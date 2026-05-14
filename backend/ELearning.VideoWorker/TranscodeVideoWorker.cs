using System.Diagnostics;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;
using ELearning.Domain.Entities;
using ELearning.Application.IRepositories;
using ELearning.Application.Interfaces;
using ELearning.Contracts;
using ELearning.Infrastructure.Commonds;
using ELearning.Application.Messaging;
using CloudinaryDotNet.Actions;
using ELearning.Application.Common.Settings;
using Microsoft.Extensions.Options;

namespace ELearning.VideoWorker;

public class TranscodeVideoWorker : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly IConfiguration _config;
    private readonly RabbitMQConsumer _consumer;
    private readonly S3Settings _s3Settings;

    private const string QueueName = QueueNames.TranscodeVideoQueue;

    public TranscodeVideoWorker(IServiceScopeFactory scopeFactory, RabbitMQConsumer consumer, IConfiguration config, IOptions<S3Settings> s3Settings)
    {
        _scopeFactory = scopeFactory;
        _consumer = consumer;
        _config = config;
        _s3Settings = s3Settings.Value;

    }

    private string FormatDuration(double seconds)
    {
        var t = TimeSpan.FromSeconds(seconds);
        // Nếu trên 1 tiếng thì hiện H:mm:ss, ngược lại mm:ss
        return t.TotalHours >= 1
            ? $"{(int)t.TotalHours}:{t.Minutes:D2}:{t.Seconds:D2}"
            : $"{t.Minutes:D2}:{t.Seconds:D2}";
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var receiveMessage = async (string body) =>
        {
            await using (var scope = _scopeFactory.CreateAsyncScope())
            {
                var unitOfWork = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
                var storageService = scope.ServiceProvider.GetRequiredService<IStorageService>();
                var repository = unitOfWork.Repository<Asset>();

                TranscodeMessage data = JsonSerializer.Deserialize<TranscodeMessage>(body) ?? throw new Exception("Message payload không hợp lệ");
                string? inputPath = null;
                var tempPaths = new List<string>();
                var video = await repository.GetByIdAsync(data.VideoId);

                if (video == null) throw new Exception("Video không tồn tại");
                try
                {


                    // local input file
                    inputPath = $"/tmp/{video.Id}_original.mp4";
                    tempPaths.Add(inputPath);
                    // Tải file gốc từ storage
                    Console.WriteLine("[WORKER] Download original from storage...");
                    // *** hãy thay GetOriginalKey() nếu tên method khác trong domain của bạn ***
                    await storageService.DownloadAsync("videos", video.Key, inputPath);

                    // Lấy thông tin video: width, height, duration
                    var (duration, width, height) = await GetVideoInfo(inputPath);
                    Console.WriteLine($"[WORKER] Video {video.Id} — {width}x{height}, duration={duration}s");
                    video.TimeEstimation = (long)duration;
                    video.ContentSummary = FormatDuration((long)duration);
                    video.ThumbnailUrl = await GenerateAndUploadThumbnail(inputPath, video, storageService, duration) ?? "";


                    // Tạo HLS variants & upload
                    var hlsCreated = await CreateHlsVariantsAndUpload(
                        inputPath,
                        video,
                        storageService,
                        duration,
                        width,
                        height,
                        tempPaths
                    );

                    if (!hlsCreated)
                    {
                        video.Status = AssetStatus.Failed;
                    }
                    else
                    {
                        video.Status = AssetStatus.Success;
                    }

                    await unitOfWork.SaveChangesAsync();
                    Console.WriteLine($"[WORKER] Hoàn tất video {video.Id}");
                }
                catch (Exception ex)
                {
                    video.ProcessingErrors.Add("Đã có lỗi xảy ra trong quá trình xử lý video. Vui lòng thử lại.");
                    throw new Exception($"Lỗi khi xử lý video: {ex.Message}", ex);
                }
                finally
                {
                    // Cleanup tạm
                    foreach (var p in tempPaths)
                    {
                        try
                        {
                            if (File.Exists(p)) File.Delete(p);
                            // Nếu là thư mục, xóa đệ quy
                            if (Directory.Exists(p)) Directory.Delete(p, true);
                        }
                        catch (Exception e)
                        {
                            Console.WriteLine($"[WARN] Xóa temp thất bại {p}: {e.Message}");
                        }
                    }
                }
            }

        };

        await _consumer.ConsumeAsync(QueueName, receiveMessage, stoppingToken);
        await Task.Delay(Timeout.Infinite);
    }

    /// <summary>
    /// Tạo các variant HLS (1080p, 720p nếu có thể), upload file segments + playlists, tạo master.m3u8 và cập nhật DB.
    /// Trả về true nếu ít nhất 1 variant được tạo.
    /// </summary>
    private async Task<bool> CreateHlsVariantsAndUpload(
        string inputPath,
        Asset video,
        IStorageService storageService,
        double duration,
        int width,
        int height,
        List<string> tempPaths)
    {
        // Định nghĩa target variants (bạn có thể điều chỉnh bitrate)
        var targets = new[]
        {
            new { Name = "1080p", Width = 1920, Height = 1080, VideoBitrate = "3500k", AudioBitrate = "128k", Bandwidth = 4000000 },
            new { Name = "720p",  Width = 1280, Height = 720,  VideoBitrate = "1500k", AudioBitrate = "96k",  Bandwidth = 1700000 },
            new { Name = "480p",  Width = 854,  Height = 480,  VideoBitrate = "800k",  AudioBitrate = "64k",  Bandwidth = 1000000 },
            new { Name = "360p",  Width = 640,  Height = 360,  VideoBitrate = "400k",  AudioBitrate = "64k",  Bandwidth = 600000 }
        };

        var created = new List<(string name, int width, int height, int bandwidth)>();

        // Temp root dir per video
        var tempRoot = $"/tmp/hls_{video.Id}";
        if (Directory.Exists(tempRoot)) Directory.Delete(tempRoot, true);
        Directory.CreateDirectory(tempRoot);
        tempPaths.Add(tempRoot);

        foreach (var t in targets)
        {
            if (height < t.Height)
            {
                Console.WriteLine($"[WORKER] Bỏ {t.Name} vì chiều cao gốc ({height}px) < {t.Height}px (không upscale).");
                continue;
            }
            Console.WriteLine($"[WORKER] Tạo variant {t.Name}...");

            var dir = Path.Combine(tempRoot, t.Name);
            Directory.CreateDirectory(dir);

            var segmentPattern = Path.Combine(dir, "seg_%05d.ts");
            var playlistPath = Path.Combine(dir, $"{t.Name}.m3u8");

            // ffmpeg command
            // -g : GOP (keyframe) - đặt sao cho tương ứng với hls_time * fps (tùy video)
            // Bạn có thể điều chỉnh -preset, -crf hoặc dùng -b:v tùy chính sách
            var args = new StringBuilder();
            args.Append("-hide_banner -loglevel error ");
            args.Append($"-y -i \"{inputPath}\" ");
            args.Append($"-c:v libx264 -preset fast -b:v {t.VideoBitrate} -maxrate {t.VideoBitrate} -bufsize 2M -vf \"scale={t.Width}:{t.Height}:force_original_aspect_ratio=decrease,pad={t.Width}:{t.Height}:(ow-iw)/2:(oh-ih)/2\" ");
            args.Append("-g 48 -keyint_min 48 -sc_threshold 0 ");
            args.Append($"-c:a aac -b:a {t.AudioBitrate} -ac 2 ");
            args.Append("-hls_time 6 -hls_list_size 0 -hls_playlist_type vod ");
            args.Append($"-hls_segment_filename \"{segmentPattern}\" \"{playlistPath}\"");

            // Console.WriteLine($"[WORKER] Chạy ffmpeg cho {t.Name}: ffmpeg {args}");
            var rc = await RunProcessAsync("ffmpeg", args.ToString());
            if (rc != 0)
            {
                // Console.WriteLine($"[ERROR] ffmpeg thất bại cho {t.Name} (exit {rc}). Bỏ variant này.");
                continue;
            }

            // Upload tất cả files trong dir
            var files = Directory.GetFiles(dir);
            foreach (var file in files)
            {
                var fileName = Path.GetFileName(file);
                var key = $"{video.Id}/hls/{t.Name}/{fileName}";
                // Console.WriteLine($"[WORKER] Upload {file} -> {key}");
                using var fs = File.OpenRead(file);
                await storageService.UploadAsync("videos", key, fs, "");
            }

            created.Add((t.Name, t.Width, t.Height, t.Bandwidth));
        }

        if (!created.Any())
        {
            video.ProcessingErrors.Add("Video không đủ chất lượng. Yêu cầu từ 360 trở lên.");
            return false;
        }

        // Tạo master.m3u8 (master playlist)
        var masterSb = new StringBuilder();
        masterSb.AppendLine("#EXTM3U");
        masterSb.AppendLine("#EXT-X-VERSION:3");
        foreach (var c in created)
        {
            // Lưu ý: đường dẫn playlist trong master là relative so với vị trí master.m3u8
            // Format: #EXT-X-STREAM-INF:BANDWIDTH=...,RESOLUTION=WxH
            masterSb.AppendLine($"#EXT-X-STREAM-INF:BANDWIDTH={c.bandwidth},RESOLUTION={c.width}x{c.height}");
            masterSb.AppendLine($"{c.name}/{c.name}.m3u8");
        }

        var masterLocalPath = Path.Combine(tempRoot, "master.m3u8");
        await File.WriteAllTextAsync(masterLocalPath, masterSb.ToString());

        // Upload master
        var masterKey = $"{video.Id}/hls/master.m3u8";
        using (var ms = File.OpenRead(masterLocalPath))
        {
            await storageService.UploadAsync("videos", masterKey, ms, "");
        }

        // Update DB: set HLS master url (giả sử SetHlsReady hoặc SetHlsMasterUrl có sẵn)
        // Ví dụ: https://cdn.example.com/{masterKey} — bạn có thể xây base url từ config/CDN
        var cdnBase = _config["Cdn:BaseUrl"]?.TrimEnd('/') ?? _s3Settings.BaseUrl?.TrimEnd('/') ?? "";
        var masterUrl = string.IsNullOrEmpty(cdnBase) ? masterKey : $"{cdnBase}/{masterKey}";


        // var scopeFactory = _serviceProvider.GetRequiredService<IServiceScopeFactory>();
        // await using var scope = _serviceProvider.CreateAsyncScope();
        // var uow = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
        // await uow.SaveChangesAsync();

        Console.WriteLine("[WORKER] Tạo HLS thành công, master url: " + masterUrl);
        return true;
    }

    /// <summary>
    /// Chạy process (ffmpeg/ffprobe). Trả về exit code. Log stderr realtime.
    /// </summary>
    private Task<int> RunProcessAsync(string fileName, string arguments)
    {
        var tcs = new TaskCompletionSource<int>();
        try
        {
            var process = new Process
            {
                StartInfo = new ProcessStartInfo
                {
                    FileName = fileName,
                    Arguments = arguments,
                    RedirectStandardError = true,
                    RedirectStandardOutput = true,
                    UseShellExecute = false,
                    CreateNoWindow = true
                },
                EnableRaisingEvents = true
            };

            process.ErrorDataReceived += (s, e) =>
            {
                if (!string.IsNullOrEmpty(e.Data))
                {
                    // CHỈ IN RA nếu dòng log chứa chữ "Error" hoặc "Failed" 
                    // (FFmpeg loglevel error thường đã làm tốt việc này rồi)
                    if (e.Data.Contains("Error", StringComparison.OrdinalIgnoreCase) ||
                        e.Data.Contains("Failed", StringComparison.OrdinalIgnoreCase))
                    {
                        Console.WriteLine($"[{fileName} ERROR] {e.Data}");
                    }
                }
            };
            process.OutputDataReceived += (s, e) =>
            {
                if (!string.IsNullOrEmpty(e.Data))
                {
                    Console.WriteLine($"[{fileName}] {e.Data}");
                }
            };

            process.Exited += (s, e) =>
            {
                tcs.TrySetResult(process.ExitCode);
                process.Dispose();
            };

            process.Start();
            process.BeginErrorReadLine();
            process.BeginOutputReadLine();
        }
        catch (Exception ex)
        {
            tcs.TrySetException(ex);
        }

        return tcs.Task;
    }

    /// <summary>
    /// Lấy duration (s), width, height bằng ffprobe
    /// </summary>
    private async Task<(double duration, int width, int height)> GetVideoInfo(string input)
    {
        // In ra: width\nheight\nduration\n
        var args = $"-v error -select_streams v:0 -show_entries stream=width,height -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 \"{input}\"";
        var psi = new ProcessStartInfo
        {
            FileName = "ffprobe",
            Arguments = args,
            RedirectStandardOutput = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        var p = Process.Start(psi);
        if (p == null) throw new Exception("Không thể start ffprobe");

        var output = await p.StandardOutput.ReadToEndAsync();
        await p.WaitForExitAsync();

        var lines = output.Split('\n', StringSplitOptions.RemoveEmptyEntries)
                          .Select(l => l.Trim())
                          .ToArray();

        int width = 0, height = 0;
        double duration = 1.0;

        // ffprobe có thể trả thứ tự khác; parse linh hoạt
        foreach (var line in lines)
        {
            if (width == 0 && int.TryParse(line, out var w)) { width = w; continue; }
            if (height == 0 && int.TryParse(line, out var h)) { height = h; continue; }
            if (double.TryParse(line, out var d)) { duration = d; continue; }
        }

        return (duration, width, height);
    }

    private async Task<string?> GenerateAndUploadThumbnail(string inputPath, Asset video, IStorageService storageService, double duration)
    {
        var thumbLocalPath = Path.Combine("/tmp", $"{video.Id}_thumb.jpg");
        var captureTime = duration > 2 ? 1 : duration / 2;

        var args = $"-hide_banner -loglevel error -y -i \"{inputPath}\" -ss {captureTime} -vframes 1 -q:v 2 \"{thumbLocalPath}\"";
        var rc = await RunProcessAsync("ffmpeg", args);

        if (rc != 0 || !File.Exists(thumbLocalPath)) return null;

        var key = $"{video.Id}/thumbnail.jpg";
        using var fs = File.OpenRead(thumbLocalPath);
        await storageService.UploadAsync("videos", key, fs, "image/jpeg");

        if (File.Exists(thumbLocalPath)) File.Delete(thumbLocalPath);

        // var cdnBase = _config["Cdn:BaseUrl"]?.TrimEnd('/') ?? _config["Storage:BaseUrl"]?.TrimEnd('/') ?? "";
        // return string.IsNullOrEmpty(cdnBase) ? key : $"{cdnBase}/{key}";

        return $"{_s3Settings.BaseUrl?.TrimEnd('/') ?? ""}/videos/{video.Id}/thumbnail.jpg";
    }
}
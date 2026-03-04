using System.Diagnostics;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;
using ELearning.Domain.Entities;
using ELearning.Application.IRepositories;
using ELearning.Application.Interfaces;

namespace ELearning.VideoWorker;

public class Worker : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly IConfiguration _config;
    private IConnection? _connection;
    private IChannel? _channel;

    public Worker(IServiceProvider serviceProvider, IConfiguration config)
    {
        _serviceProvider = serviceProvider;
        _config = config;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var factory = new ConnectionFactory()
        {
            HostName = _config["RabbitMQ:Host"]!,
            UserName = _config["RabbitMQ:User"]!,
            Password = _config["RabbitMQ:Pass"]!,
            AutomaticRecoveryEnabled = true
        };

        _connection = await factory.CreateConnectionAsync(stoppingToken);
        _channel = await _connection.CreateChannelAsync();

        await _channel.QueueDeclareAsync(queue: "video-processing", durable: true, exclusive: false, autoDelete: false);
        await _channel.BasicQosAsync(0, 1, false);

        var consumer = new AsyncEventingBasicConsumer(_channel);
        consumer.ReceivedAsync += async (sender, ea) =>
        {
            try
            {
                Console.WriteLine("[WORKER] Nhận message, bắt đầu xử lý...");
                await using var scope = _serviceProvider.CreateAsyncScope();
                var unitOfWork = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
                var storageService = scope.ServiceProvider.GetRequiredService<IStorageService>();
                var repository = unitOfWork.Repository<CourseVideo>();

                var message = Encoding.UTF8.GetString(ea.Body.ToArray());
                Console.WriteLine($"[WORKER] Payload: {message}");

                VideoMessage? data = null;
                try
                {
                    data = JsonSerializer.Deserialize<VideoMessage>(message);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[ERROR] Payload không parse được: {ex.Message}");
                }

                if (data == null)
                {
                    Console.WriteLine("[ERROR] Payload null -> Nack (no requeue)");
                    await (_channel?.BasicNackAsync(ea.DeliveryTag, false, false) ?? ValueTask.CompletedTask);
                    return;
                }

                string? inputPath = null;
                var tempPaths = new List<string>();

                try
                {
                    var video = await repository.GetByIdAsync(data.VideoId);
                    if (video == null) throw new Exception("Video không tồn tại");

                    // local input file
                    inputPath = $"/tmp/{video.Id}_original.mp4";
                    tempPaths.Add(inputPath);

                    // Tải file gốc từ storage
                    Console.WriteLine("[WORKER] Download original from storage...");
                    // *** hãy thay GetOriginalKey() nếu tên method khác trong domain của bạn ***
                    await storageService.DownloadAsync(_config["Storage:Bucket"] ?? "elearning-videos", video.S3Key, inputPath);

                    // Lấy thông tin video: width, height, duration
                    var (duration, width, height) = await GetVideoInfo(inputPath);
                    Console.WriteLine($"[WORKER] Video {video.Id} — {width}x{height}, duration={duration}s");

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
                        // Nếu không tạo được variant (ví dụ input quá thấp), bạn có thể:
                        // - chỉ upload original và mark as ready
                        // - hoặc mark as original_only
                        Console.WriteLine("[WORKER] Không tạo được variant HLS (video quá thấp). Đánh dấu video chỉ có original.");
                        video.Status = VideoStatus.Ready;//Nếu việc tạo thất bại, sẽ set status bằng fail.
                        await unitOfWork.SaveChangesAsync();
                    }

                    // ACK
                    await (_channel?.BasicAckAsync(ea.DeliveryTag, false) ?? ValueTask.CompletedTask);
                    Console.WriteLine($"[WORKER] Hoàn tất video {video.Id}");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[ERROR] Xử lý thất bại: {ex.Message}");
                    try
                    {
                        await (_channel?.BasicNackAsync(ea.DeliveryTag, false, false) ?? ValueTask.CompletedTask);
                    }
                    catch (Exception nackEx)
                    {
                        Console.WriteLine($"[ERROR] Nack thất bại: {nackEx.Message}");
                    }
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
            catch (Exception ex)
            {
                Console.WriteLine($"[ERROR] Lỗi khi xử lý message: {ex.Message}");
                try
                {
                    await (_channel?.BasicNackAsync(ea.DeliveryTag, false, false) ?? ValueTask.CompletedTask);
                }
                catch (Exception nackEx)
                {
                    Console.WriteLine($"[ERROR] Nack thất bại: {nackEx.Message}");
                }
            }

        };

        await _channel.BasicConsumeAsync(queue: "video-processing", autoAck: false, consumer: consumer);
        await Task.Delay(Timeout.Infinite);
    }

    /// <summary>
    /// Tạo các variant HLS (1080p, 720p nếu có thể), upload file segments + playlists, tạo master.m3u8 và cập nhật DB.
    /// Trả về true nếu ít nhất 1 variant được tạo.
    /// </summary>
    private async Task<bool> CreateHlsVariantsAndUpload(
        string inputPath,
        CourseVideo video,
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
            new { Name = "720p",  Width = 1280, Height = 720,  VideoBitrate = "1500k", AudioBitrate = "96k",  Bandwidth = 1700000 }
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
            args.Append($"-y -i \"{inputPath}\" ");
            args.Append($"-c:v libx264 -preset fast -b:v {t.VideoBitrate} -maxrate {t.VideoBitrate} -bufsize 2M -vf \"scale={t.Width}:{t.Height}:force_original_aspect_ratio=decrease,pad={t.Width}:{t.Height}:(ow-iw)/2:(oh-ih)/2\" ");
            args.Append("-g 48 -keyint_min 48 -sc_threshold 0 ");
            args.Append($"-c:a aac -b:a {t.AudioBitrate} -ac 2 ");
            args.Append("-hls_time 6 -hls_list_size 0 -hls_playlist_type vod ");
            args.Append($"-hls_segment_filename \"{segmentPattern}\" \"{playlistPath}\"");

            Console.WriteLine($"[WORKER] Chạy ffmpeg cho {t.Name}: ffmpeg {args}");
            var rc = await RunProcessAsync("ffmpeg", args.ToString());
            if (rc != 0)
            {
                Console.WriteLine($"[ERROR] ffmpeg thất bại cho {t.Name} (exit {rc}). Bỏ variant này.");
                continue;
            }

            // Upload tất cả files trong dir
            var files = Directory.GetFiles(dir);
            foreach (var file in files)
            {
                var fileName = Path.GetFileName(file);
                var key = $"videos/{video.Id}/hls/{t.Name}/{fileName}";
                Console.WriteLine($"[WORKER] Upload {file} -> {key}");
                using var fs = File.OpenRead(file);
                await storageService.UploadAsync(_config["Storage:Bucket"] ?? "elearning-videos", key, fs);
            }

            created.Add((t.Name, t.Width, t.Height, t.Bandwidth));
        }

        if (!created.Any())
        {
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
        var masterKey = $"videos/{video.Id}/hls/master.m3u8";
        using (var ms = File.OpenRead(masterLocalPath))
        {
            await storageService.UploadAsync(_config["Storage:Bucket"] ?? "elearning-videos", masterKey, ms);
        }

        // Update DB: set HLS master url (giả sử SetHlsReady hoặc SetHlsMasterUrl có sẵn)
        // Ví dụ: https://cdn.example.com/{masterKey} — bạn có thể xây base url từ config/CDN
        var cdnBase = _config["Cdn:BaseUrl"]?.TrimEnd('/') ?? _config["Storage:BaseUrl"]?.TrimEnd('/') ?? "";
        var masterUrl = string.IsNullOrEmpty(cdnBase) ? masterKey : $"{cdnBase}/{masterKey}";

        video.HslMasterUrl = masterUrl;
        // Lưu thay đổi
        var scopeFactory = _serviceProvider.GetRequiredService<IServiceScopeFactory>();
        await using var scope = _serviceProvider.CreateAsyncScope();
        var uow = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
        await uow.SaveChangesAsync();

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
                    Console.WriteLine($"[{fileName}] {e.Data}");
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
}

public class VideoMessage
{
    public Guid VideoId { get; set; }
}
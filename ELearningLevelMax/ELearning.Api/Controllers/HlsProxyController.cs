// HlsProxyController.cs
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.AspNetCore.Mvc;
using System.Text.RegularExpressions;

[ApiController]
[Route("api/hls")]
public class HlsProxyController : ControllerBase
{
    private readonly IAmazonS3 _s3;
    private readonly string _bucket = "videos";

    public HlsProxyController(IAmazonS3 s3)
    {
        _s3 = s3;
    }

    [HttpGet("{videoId}/master.m3u8")]
    public async Task<IActionResult> GetMaster(string videoId)
    {
        var key = $"{videoId}/hls/master.m3u8";
        return await ServePlaylist(key);
    }

    [HttpGet("segment")]
    public async Task<IActionResult> GetSegment([FromQuery] string path)
    {
        if (string.IsNullOrEmpty(path)) return BadRequest();
        if (path.Contains("..")) return BadRequest();

        try
        {
            var request = new GetObjectRequest { BucketName = _bucket, Key = path };
            var response = await _s3.GetObjectAsync(request);

            if (path.EndsWith(".m3u8"))
                return await RewriteAndServe(response, path);

            return File(response.ResponseStream, "video/mp2t");
        }
        catch (AmazonS3Exception ex)
        {
            Console.WriteLine($"S3 Error: {ex.Message}");
            return StatusCode((int)ex.StatusCode);
        }
    }

    private async Task<IActionResult> ServePlaylist(string key)
    {
        var request = new GetObjectRequest { BucketName = _bucket, Key = key };
        var response = await _s3.GetObjectAsync(request);
        return await RewriteAndServe(response, key);
    }

    private async Task<IActionResult> RewriteAndServe(GetObjectResponse response, string currentPath)
    {
        using var reader = new StreamReader(response.ResponseStream);
        var content = await reader.ReadToEndAsync();

        var lastSlash = currentPath.LastIndexOf('/');
        var dir = lastSlash != -1 ? currentPath[..(lastSlash + 1)] : "";

        var rewritten = Regex.Replace(content, @"^(?!#)([^\r\n]+)\r?$", match =>
        {
            var line = match.Groups[1].Value.Trim();
            if (string.IsNullOrEmpty(line) || line.StartsWith("http")) return line;

            // Ghép dir + line, KHÔNG dùng EscapeDataString cho toàn bộ
            // để tránh encode dấu / thành %2F rồi lại bị lẫn bucket vào path
            var fullPath = line.StartsWith("/")
                ? line.TrimStart('/')           // path tuyệt đối → bỏ leading /
                : $"{dir}{line}";               // path tương đối → ghép dir

            return $"/api/hls/segment?path={Uri.EscapeDataString(fullPath)}";
        }, RegexOptions.Multiline);

        return Content(rewritten, "application/x-mpegURL");
    }
}
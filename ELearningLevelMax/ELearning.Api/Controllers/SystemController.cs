using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
public class SystemController : ControllerBase
{
    private readonly IAmazonS3 _s3Client;

    public SystemController(IAmazonS3 s3Client)
    {
        _s3Client = s3Client;
    }

    [HttpGet("setup-minio-cors")]
    public async Task<IActionResult> SetupCors()
    {
        var bucketName = "ten-bucket-cua-ban"; // THAY TÊN BUCKET CỦA BẠN VÀO ĐÂY

        var request = new PutCORSConfigurationRequest
        {
            BucketName = bucketName,
            Configuration = new CORSConfiguration
            {
                Rules = new List<CORSRule>
                {
                    new CORSRule
                    {
                        Id = "AllowFrontendDirectAccess",
                        AllowedHeaders = new List<string> { "*" },
                        AllowedMethods = new List<string> { "GET", "HEAD" },
                        AllowedOrigins = new List<string> { "*" }, // Cho phép tất cả hoặc điền http://localhost:3000
                        ExposeHeaders = new List<string> { "ETag", "Content-Length", "Content-Range" }, // QUAN TRỌNG ĐỂ XEM VIDEO
                        MaxAgeSeconds = 3600
                    }
                }
            }
        };

        try
        {
            await _s3Client.PutCORSConfigurationAsync(request);
            return Ok("Cấu hình CORS cho MinIO thành công!");
        }
        catch (Exception ex)
        {
            return BadRequest($"Lỗi: {ex.Message}");
        }
    }
}



using Amazon.S3;
using ELearning.Application.Interfaces;

namespace ELearning.Infrastructure.Services;

public class VideoService : IVideoService
{
    private readonly IAmazonS3 _amazonS3;
    public VideoService(IAmazonS3 amazonS3)
    {
        _amazonS3 = amazonS3;
    }
    public async Task<Stream> GetVideoStreamAsync(Guid videoId, string filePath)
    {
        // Giả sử cấu trúc thư mục trên MinIO là: videos/{videoId}/{filePath}
        string objectKey = $"videos/{videoId}/{filePath}";
        string bucketName = "elearning-videos";

        var memoryStream = new MemoryStream();

        // Sử dụng MinioClient để lấy Object
        var response = await _amazonS3.GetObjectAsync(bucketName, objectKey);
        await response.ResponseStream.CopyToAsync(memoryStream);

        memoryStream.Position = 0; // Reset con trỏ về đầu stream để Controller đọc được
        return memoryStream;
    }
}

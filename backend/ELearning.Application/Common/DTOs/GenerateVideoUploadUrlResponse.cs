public class GenerateVideoUploadUrlResponse
{
    public string UploadUrl { get; set; } = null!;
    public string S3Key { get; set; } = null!;
    public Guid VideoId { get; set; }
}


namespace ELearning.Infrastructure.Commonds;

public class UploadPolicy
{
    public string Bucket { get; set; } = string.Empty;

    public string[] AllowedTypes { get; set; } = Array.Empty<string>();
    public long MaxFileSize { get; set; }

    public long ExpireMinutes { get; set; } = 5;
}

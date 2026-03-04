namespace ELearning.Domain.Common;

public enum MediaType
{
    Video,
    File,
    Image
}

public class Media : BaseEntity
{
    public string OwnerId { get; set; } = null!;
    public string Url { get; set; } = null!;
    public string PublicId { get; set; } = null!;

    public string ContentType { get; set; } = null!;
    public long FileSize { get; set; }
    public int? Duration { get; set; } // Chỉ áp dụng cho Video
}

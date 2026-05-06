

using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class Asset : BaseEntity
{
    public long? LectureId { get; set; }
    public string Class { get; set; } = "asset";
    public long UserId { get; set; }
    public AssetType AssetType { get; set; }
    public string Title { get; set; } = null!;
    public AssetStatus Status { get; set; }
    public string Body { get; set; } = string.Empty;
    public string ThumbnailUrl { get; set; } = string.Empty;
    public string SourceUrl { get; set; } = string.Empty;
    public string ContentSummary { get; set; } = string.Empty;
    public string Key { get; set; } = null!;
    public List<string> ProcessingErrors { get; set; } = new List<string>();
    public long TimeEstimation { get; set; } = 0;
}

public enum AssetStatus
{
    Processing = 0,
    Success = 1,
    Failed = -1
}

public enum AssetType
{
    Video,
    ExternalLink,
    SourceCode,
    File
}

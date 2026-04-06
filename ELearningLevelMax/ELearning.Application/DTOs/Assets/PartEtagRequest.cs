

namespace ELearning.Application.DTOs.Assets;

public class PartETagRequest
{
    public int PartNumber { get; set; }
    public string ETag { get; set; } = string.Empty;
}
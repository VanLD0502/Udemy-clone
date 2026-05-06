



namespace ELearning.Application.Features.Assets.DTOs;

public class MAssetCompleteRequest
{
    public string Bucket { get; set; } = string.Empty;
    public string Key { get; set; } = string.Empty;
    public string UploadId { get; set; } = string.Empty;
    public List<PartETagRequest> Parts { get; set; } = new List<PartETagRequest>();
}










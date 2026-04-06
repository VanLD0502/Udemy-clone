using ELearning.Application.Common;

namespace ELearning.Application.DTOs.Media;

public class SignatureRequest
{
    public string Bucket { get; set; } = string.Empty;
    public string Acl { get; set; } = "public-read";
    public string ContentType { get; set; } = string.Empty;
}


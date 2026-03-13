using ELearning.Application.Common;

namespace ELearning.Application.DTOs.Media;

public class SignatureRequest
{
    public string Acl { get; set; } = "public-read";
    public UploadType UploadType { get; set; }
    public string ContentType { get; set; } = string.Empty;
}


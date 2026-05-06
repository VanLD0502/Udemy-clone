


namespace ELearning.Application.Features.Assets.DTOs;

public class SignatureResponse
{
    public string Url { get; set; } = string.Empty;
    public string? Signature { get; set; }
    public Dictionary<string, string>? Fields { get; set; } = new Dictionary<string, string>();
}










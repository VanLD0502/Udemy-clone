namespace ELearning.Application.DTOs.Media;

public class SignatureResponse
{
    public string Url { get; set; } = string.Empty;
    public string? Signature { get; set; }
    public Dictionary<string, string>? Fields { get; set; } = new Dictionary<string, string>();
}
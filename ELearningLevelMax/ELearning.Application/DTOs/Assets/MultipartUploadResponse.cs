
using System.Text.Json.Serialization;

namespace ELearning.Application.DTOs.Assets;

public class MultipartUploadResponse
{
    //Nếu null thì k trả về
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Key { get; set; }
    public string Signature { get; set; } = string.Empty;
}
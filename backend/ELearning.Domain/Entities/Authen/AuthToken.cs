using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class AuthToken : BaseEntity
{
    public long UserId { get; set; } = 0;
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public string? CreatedByIp { get; set; }
    public string? UserAgent { get; set; }
    public bool IsRevoked { get; set; } = false;
    public DateTime? RevokedAt { get; set; }
}

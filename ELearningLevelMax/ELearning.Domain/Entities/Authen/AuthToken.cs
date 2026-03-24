using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class AuthToken : BaseEntity
{
    public long UserId { get; set; } = 0;
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
}
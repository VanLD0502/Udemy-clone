

using Microsoft.AspNetCore.Identity;
namespace ELearning.Domain.Entities;

public class AppUser : IdentityUser<long>
{
    public DateTime? CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string AvatarUrl { get; set; } = string.Empty;
    public string CountryCode { get; set; } = string.Empty;
    public string CurrencyCode { get; set; } = string.Empty;
    public string HeadLine { get; set; } = string.Empty;
    public string Bio { get; set; } = string.Empty;
    public string FacebookUrl { get; set; } = string.Empty;
    public string LinkedinUrl { get; set; } = string.Empty;
    public string TikTokUrl { get; set; } = string.Empty;
    public string InstagramUrl { get; set; } = string.Empty;
    public string WebsiteUrl { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;

}



using Microsoft.AspNetCore.Identity;
namespace ELearning.Domain.Entities;

public class AppUser : IdentityUser<long>
{
    public DateTime? CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;

    public string? AvatarUrl { get; set; }
    public string? AvatarPublicId { get; set; }
}
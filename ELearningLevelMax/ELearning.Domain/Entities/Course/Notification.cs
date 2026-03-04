using ELearning.Domain.Enums;

namespace ELearning.Models.Entities.Courses;

public class Notification
{
    public int Id { get; set; }
    public string UserId { get; set; } = null!;
    public NotificationType Type { get; set; }
    public string Title { get; set; } = null!;
    public string Message { get; set; } = null!;
    public bool IsRead { get; set; }
    public string? RelatedUrl { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

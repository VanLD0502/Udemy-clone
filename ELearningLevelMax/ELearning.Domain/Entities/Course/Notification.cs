using ELearning.Domain.Enums;

namespace ELearning.Models.Entities.Courses;

public class Notification
{
    public long Id { get; set; }
    public long UserId { get; set; }
    public NotificationType Type { get; set; }
    public string Title { get; set; } = null!;
    public string Message { get; set; } = null!;
    public bool IsRead { get; set; }
    public string? RelatedUrl { get; set; }
    public long? TargetId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

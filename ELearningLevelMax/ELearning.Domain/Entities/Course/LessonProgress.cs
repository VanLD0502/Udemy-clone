using ELearning.Domain.Common;
namespace ELearning.Domain.Entities;

public class LessonProgress : BaseEntity
{
    public string UserId { get; set; } = null!;
    public int LessonId { get; set; }
    public int EnrollmentId { get; set; }
    public bool IsCompleted { get; set; }
    public int WatchedDuration { get; set; }
    public int LastPosition { get; set; }
    public DateTime? CompletedAt { get; set; }
}

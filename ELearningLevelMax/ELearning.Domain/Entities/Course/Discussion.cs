using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class Discussion : BaseEntity
{
    public string CourseId { get; set; } = null!;
    public int? LessonId { get; set; }
    public string UserId { get; set; } = null!;
    public int? ParentId { get; set; }
    public string? Title { get; set; }
    public string Content { get; set; } = null!;
}

using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class Enrollment : BaseEntity
{
    public long UserId { get; set; }
    public long CourseId { get; set; }
    public long? OrderId { get; set; }
    public DateTime? CompletedAt { get; set; }

    // Navigation properties
    public virtual Course Course { get; set; } = null!;
}


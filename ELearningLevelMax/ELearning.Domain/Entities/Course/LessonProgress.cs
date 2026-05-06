using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class LessonProgress : BaseEntity
{
    public long UserId { get; set; }
    public long LectureId { get; set; }
    public long EnrollmentId { get; set; }
    public bool IsCompleted { get; set; }
    public long WatchedDuration { get; set; }  // in milliseconds
    public long LastPosition { get; set; }     // in milliseconds
    public DateTime? CompletedAt { get; set; }

    [ForeignKey("UserId")]
    public virtual AppUser User { get; set; } = null!;

    [ForeignKey("LectureId")]
    public virtual Lecture Lecture { get; set; } = null!;

    [ForeignKey("EnrollmentId")]
    public virtual Enrollment Enrollment { get; set; } = null!;
}


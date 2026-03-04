using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class Enrollment : BaseEntity
{
    public string UserId { get; set; } = null!;
    public string CourseId { get; set; } = null!;
    public DateTime EnrolledAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    public decimal ProgressPercentage { get; set; }
    public int LastAccessedLessonId { get; set; }
    public string? CertificateUrl { get; set; }
    public EnrollmentStatus Status { get; set; }
}

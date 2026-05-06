using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class CourseReview : BaseEntity
{
    public long CourseId { get; set; }

    public long? ReviewerId { get; set; }
    public string? RequestMessage { get; set; }
    public long? RequestedByReviewerId { get; set; }
    public ReviewStatus Status { get; set; } = ReviewStatus.Reviewing;
    public DateTime? RequestedAt { get; set; }
    public string? ReviewFeedback { get; set; }
    public DateTime? LockedAt { get; set; }

    public Course Course { get; set; } = null!;
    public AppUser Reviewer { get; set; } = null!;

}

using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class CourseReview : BaseEntity
{
    public Guid CourseDraftId { get; set; }
    public CourseDraft CourseDraft { get; set; } = default!;

    public Guid? ReviewerId { get; set; }

    public ReviewStatus Status { get; set; } = ReviewStatus.Pending;

    public string? Comment { get; set; }

    public string? CourseDraftContent { get; set; }

    // Navigation
    public ICollection<ReviewError> Errors { get; set; } = new List<ReviewError>();
}
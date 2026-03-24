using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class CourseReview : BaseEntity
{
    public long CourseId { get; set; }

    public long? ReviewerId { get; set; }

    public ReviewStatus Status { get; set; } = ReviewStatus.Pending;

    public string? Comment { get; set; }

    // Navigation
    public ICollection<ReviewError> Errors { get; set; } = new List<ReviewError>();
}
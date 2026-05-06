using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class ReviewError : BaseEntity
{

    public long CourseReviewId { get; set; }
    public CourseReview CourseReview { get; set; } = default!;

    public ReviewField Field { get; set; }

    public string Message { get; set; } = default!;

    // // Dùng cho lỗi ở level con (lesson, section...)
    // public Guid? TargetId { get; set; }
}

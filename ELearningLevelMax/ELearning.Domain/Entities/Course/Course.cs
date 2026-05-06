using ELearning.Domain.Common;
using ELearning.Domain.Enums;
using System.ComponentModel.DataAnnotations.Schema;
namespace ELearning.Domain.Entities;

public class Course : BaseEntity
{
    public long InstructorId { get; set; }
    public string? Title { get; set; } = null!;
    public string? Subtitle { get; set; } // Added Subtitle field
    public string? Slug { get; set; } = null!;
    public string? Description { get; set; } = null!;
    public string? ThumbnailKey { get; set; }
    public int? CategoryId { get; set; }
    public int? SubCategoryId { get; set; }
    public CourseLevel Level { get; set; } = CourseLevel.Beginner;
    public int? PriceTierId { get; set; }
    public string? Language { get; set; }
    public string? Requirements { get; set; }
    public string? WhatYouWillLearn { get; set; }
    public string? WhoIsCourseFor { get; set; }
    public string ReviewFeedback { get; set; } = string.Empty;
    public double? Rating { get; set; }
    public int? NumReviews { get; set; }
    public CourseStatus? Status { get; set; }
    public DateTime? MaintenanceStartTime { get; set; }
    public DateTime? LastCurriculumUpdateAt { get; set; }

    public bool? IsPaid { get; set; }

    //Khóa ngoại
    public virtual PriceTier? PriceTier { get; set; }

    [ForeignKey("CategoryId")]
    public virtual Category? Category { get; set; }

    [ForeignKey("SubCategoryId")]
    public virtual Category? SubCategory { get; set; }

    public long VideoLength { get; set; }
    public long? PromoVideoAssetId { get; set; }

    [ForeignKey("PromoVideoAssetId")]
    public virtual Asset? PromoVideoAsset { get; set; }

    public AppUser Instructor { get; set; } = null!;

    public virtual ICollection<CourseTopic> CourseTopics { get; set; } = new List<CourseTopic>();
    public virtual CourseRatingSummary? RatingSummary { get; set; }

    public bool IsCurriculumSealed()
    {
        // Giáo trình bị phong ấn ngay khi giảng viên lập lịch bảo trì
        return MaintenanceStartTime.HasValue;
    }

    public bool IsUnderActiveMaintenance()
    {
        var now = DateTime.UtcNow;

        // Chặn học viên ngay khi đến giờ hẹn bảo trì
        // Khi bảo trì xong, MaintenanceStartTime sẽ được set về null để mở khóa
        return MaintenanceStartTime.HasValue && now >= MaintenanceStartTime.Value;
    }
}

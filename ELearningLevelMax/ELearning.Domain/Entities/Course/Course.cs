using ELearning.Domain.Common;
using ELearning.Domain.Enums;
namespace ELearning.Domain.Entities;

public class Course : BaseEntity
{
    public long InstructorId { get; set; }
    public string? Title { get; set; } = null!;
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
    public CourseStatus? Status { get; set; }

    public bool? IsPaid { get; set; }

    //Khóa ngoại
    public virtual PriceTier? PriceTier { get; set; }
    public long VideoLength { get; set; }
}
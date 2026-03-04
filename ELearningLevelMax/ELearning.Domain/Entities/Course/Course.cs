using ELearning.Domain.Common;
using ELearning.Domain.Enums;
namespace ELearning.Domain.Entities;

public class Course : BaseEntity
{
    public string InstructorId { get; set; } = null!;
    public string? Title { get; set; } = null!;
    public string? Slug { get; set; } = null!;
    public string? Description { get; set; } = null!;
    public string? ThumbnailUrl { get; set; } = null!;
    public string? ThumbnailPublicId { get; set; } = null!;
    public int? CategoryId { get; set; }
    public CourseLevel? Level { get; set; }
    public int? PriceTierId { get; set; }
    public decimal? DiscountPrice { get; set; }
    public string? Language { get; set; }
    public string? Requirements { get; set; }
    public string? WhatYouWillLearn { get; set; }
    public CourseStatus? Status { get; set; }

    //Khóa ngoại
    public virtual PriceTier? PriceTier { get; set; }
    public virtual ICollection<CourseSection> Sections { get; set; } = new List<CourseSection>();
}
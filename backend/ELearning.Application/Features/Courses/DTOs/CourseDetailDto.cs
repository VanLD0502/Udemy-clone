using ELearning.Domain.Entities;
using ELearning.Domain.Enums;





namespace ELearning.Application.Features.Courses.DTOs
{
    public class CourseDetailDto
    {
        public long Id { get; set; }
        public long InstructorId { get; set; }
        public string? Title { get; set; }
        public string? Subtitle { get; set; }
        public string? Slug { get; set; }
        public string? Description { get; set; }
        public string? ThumbnailKey { get; set; }
        public int? CategoryId { get; set; }
        public int? SubCategoryId { get; set; }
        public CourseLevel Level { get; set; }
        public int? PriceTierId { get; set; }
        public string? Language { get; set; }
        public string? Requirements { get; set; }
        public string? WhatYouWillLearn { get; set; }
        public string? WhoIsCourseFor { get; set; }
        public CourseStatus? Status { get; set; }
        public bool? IsPaid { get; set; }
        public long VideoLength { get; set; }

        public long? PromoVideoAssetId { get; set; }
        public Asset? PromoVideoAsset { get; set; }

        public PriceTier? PriceTier { get; set; }
        public AppUser Instructor { get; set; } = null!;
        public Category? Category { get; set; }
        public Category? SubCategory { get; set; }

        // Mở rộng thông tin trạng thái cho UI
        public bool IsEnrolled { get; set; }
        public bool IsOwner { get; set; }
        public double Rating { get; set; }
        public int ReviewCount { get; set; }
        public DateTime? UpdatedAt { get; set; }

        public int Rating1Count { get; set; }
        public int Rating2Count { get; set; }
        public int Rating3Count { get; set; }
        public int Rating4Count { get; set; }
        public int Rating5Count { get; set; }

        public PriceResponseDto PriceInfo { get; set; } = new();
        public PriceResponseDto? DiscountPriceInfo { get; set; }
        public int? DiscountPercent { get; set; }
    }
}













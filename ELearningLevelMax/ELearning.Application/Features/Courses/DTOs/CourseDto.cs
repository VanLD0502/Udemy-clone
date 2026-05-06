using ELearning.Domain.Enums;



namespace ELearning.Application.Features.Courses.DTOs;

public class CourseDto
{
    public long Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string ThumbnailKey { get; set; } = string.Empty;
    public string InstructorName { get; set; } = string.Empty;
    public CourseLevel Level { get; set; }
    public bool IsPaid { get; set; }
    
    // Bản địa hóa giá
    public PriceResponseDto PriceInfo { get; set; } = new();
    
    // Thông tin khuyến mãi (nếu có chiến dịch)
    public PriceResponseDto? DiscountPriceInfo { get; set; }
    public int? DiscountPercent { get; set; }

    // Thông tin bổ sung
    public CourseStatus Status { get; set; }
    public double Rating { get; set; }
    public int ReviewCount { get; set; }
    public long VideoLength { get; set; }
    public int StudentCount { get; set; }
    public double Progress { get; set; } // Completeness percentage
}








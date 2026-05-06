using ELearning.Application.Features.Courses.DTOs;




namespace ELearning.Application.Features.Carts.DTOs;

public class CartItemResponse
{
    public long Id { get; set; }
    public long CourseId { get; set; }
    public string Title { get; set; } = "";
    public decimal PriceBeforeDiscount { get; set; }
    public decimal DiscountedPrice { get; set; }
    public string Thumbnail { get; set; } = "";
    public decimal Discount { get; set; } = 0;
    public string? CouponCode { get; set; }
    public bool IsCouponValid { get; set; }
    public string? Error { get; set; }
    public string? InstructorName { get; set; }
    public string Slug { get; set; } = "";
    public bool IsSelected { get; set; }

    public PriceResponseDto BasePriceInfo { get; set; } = new();
    public PriceResponseDto DiscountedPriceInfo { get; set; } = new();
}












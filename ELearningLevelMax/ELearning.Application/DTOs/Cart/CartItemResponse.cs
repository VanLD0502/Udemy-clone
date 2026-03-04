
namespace ELearning.Application.DTOs.Cart;

public class CartItemResponse
{
    public Guid Id { get; set; }
    public Guid CourseId { get; set; }
    public string Title { get; set; } = "";
    public decimal Price { get; set; }
    public string Thumbnail { get; set; } = "";
    public decimal Discount { get; set; } = 0;
    public string? CouponCode { get; set; }
    public bool IsCouponValid { get; set; }
    public string? Error { get; set; }
}

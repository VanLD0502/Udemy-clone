
namespace ELearning.Application.Common.DTOs;

public class CartItemValidationResult
{
    public Guid CourseId { get; set; }
    public string? CouponCode { get; set; }
    public bool IsValid { get; set; }
    public string? Error { get; set; }
}
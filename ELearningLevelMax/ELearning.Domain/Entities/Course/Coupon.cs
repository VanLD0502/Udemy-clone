using ELearning.Domain.Common;

namespace ELearning.Models.Entities;

public enum CouponType
{
    Manual,
    Global,
    AutoApplied
}


public class Coupon : BaseEntity
{

    public string Code { get; set; } = null!;// Ví dụ: BF2026, SUMMER5
    public decimal DiscountValue { get; set; }
    public CouponType Type { get; set; }
    public Guid? CourseId { get; set; }
    public int UsageLimit { get; set; }
    public int UsedCount { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }
    public bool IsActive { get; set; }
    public string? CreatedBy { get; set; }
}
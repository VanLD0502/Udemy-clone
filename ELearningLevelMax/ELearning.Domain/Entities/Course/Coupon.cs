using ELearning.Domain.Common;

namespace ELearning.Models.Entities;

public enum CouponType
{
    Manual,
    Global,
}


public class Coupon : BaseEntity
{

    public string Code { get; set; } = null!;
    public decimal DiscountValue { get; set; }
    public long? CourseId { get; set; }
    public int UsageLimit { get; set; }
    public int UsedCount { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }
    public bool IsActive { get; set; }
    public long? CreatedBy { get; set; }
}
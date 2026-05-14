using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public enum CouponType
{
    FixedPrice,   // Ví dụ: Đặt giá khóa học cố định thành $12.99
    Percentage,   // Ví dụ: Giảm 50%
    Free,         // Ví dụ: Miễn phí 100%
    TierMapping   // Ví dụ: Mapping theo Price Tiers (Udemy Style)
}

public class Coupon : BaseEntity
{
    public string Code { get; set; } = null!;

    // Nếu là FixedPrice thì đây là giá bán cuối cùng. 
    // Nếu là Percentage thì đây là phần trăm giảm (ví dụ: 50).
    public decimal DiscountValue { get; set; }

    public CouponType Type { get; set; }

    public long? CourseId { get; set; }
    public long? InstructorId { get; set; } // Giảng viên tạo mã này

    public int UsageLimit { get; set; }
    public int UsedCount { get; set; }

    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }

    public bool IsActive { get; set; }

    // Navigation index
    public virtual Course? Course { get; set; }

    public bool IsValid(long? targetCourseId, DateTime now)
    {
        if (!IsActive) return false;
        if (ExpiryDate < now) return false;
        if (UsageLimit > 0 && UsedCount >= UsageLimit) return false;
        if (CourseId.HasValue && targetCourseId.HasValue && CourseId != targetCourseId) return false;

        return true;
    }

    public decimal CalculateDiscountedPrice(decimal basePrice)
    {
        return Type switch
        {
            CouponType.Free => 0,
            CouponType.Percentage => basePrice * (1 - DiscountValue / 100m),
            CouponType.FixedPrice => DiscountValue,
            _ => basePrice
        };
    }
}

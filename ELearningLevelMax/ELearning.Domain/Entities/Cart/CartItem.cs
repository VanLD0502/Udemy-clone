
using ELearning.Domain.Common;
using ELearning.Models.Entities;

namespace ELearning.Domain.Entities;

public class CartItem : BaseEntity
{
    public long CourseId { get; set; }
    public long? CouponId { get; set; }
    public Course Course { get; set; } = null!;
    public Coupon? Coupon { get; set; }
    public bool IsSelected { get; set; } = true;
    public long CartId { get; set; }
}
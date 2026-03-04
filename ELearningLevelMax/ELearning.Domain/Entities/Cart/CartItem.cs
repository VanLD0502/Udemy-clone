
using ELearning.Domain.Common;
using ELearning.Models.Entities;

namespace ELearning.Domain.Entities;

public class CartItem : BaseEntity
{
    public Guid CourseId { get; set; }
    public Guid CartListId { get; set; }
    public string CouponId { get; set; } = string.Empty;

    public Course Course { get; set; } = null!;
    public CartList CartList { get; set; } = null!;
    public Coupon? Coupon { get; set; }
}
using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class Banner : BaseEntity
{
    public string Title { get; set; } = null!;
    public string Subtitle { get; set; } = null!;
    public string ImageKey   { get; set; } = null!;
    public string? LinkUrl { get; set; }
    
    // Liên kết với mã coupon global của chiến dịch này
    public string? CouponCode { get; set; }
    public long? CouponId { get; set; }
    public virtual Coupon? Coupon { get; set; }
    
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }
    
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}

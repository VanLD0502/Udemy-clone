namespace ELearning.Domain.Entities;

public class OrderItem
{
    public long Id { get; set; }
    public long CourseId { get; set; }
    public decimal BasePrice { get; set; }
    public decimal FinalPrice { get; set; }
    public long? CouponId { get; set; }
    public long OrderId { get; set; }
    public Order Order { get; set; } = null!;
    public Course Course { get; set; } = null!;
}

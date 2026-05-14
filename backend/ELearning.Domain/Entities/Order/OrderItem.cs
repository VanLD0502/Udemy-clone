using System.ComponentModel.DataAnnotations.Schema;
namespace ELearning.Domain.Entities;

public class OrderItem
{
    public long Id { get; set; }
    public long CourseId { get; set; }
    [Column(TypeName = "decimal(18,2)")]
    public decimal BasePrice { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal FinalPrice { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal PlatformFee { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal InstructorEarning { get; set; } = 0;
    
    public long? CouponId { get; set; }
    public long OrderId { get; set; }
    public Order Order { get; set; } = null!;
    public Course Course { get; set; } = null!;
}

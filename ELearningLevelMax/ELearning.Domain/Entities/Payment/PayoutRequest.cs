using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class PayoutRequest : BaseEntity
{
    public long InstructorId { get; set; }
    
    // Yêu cầu rút tiền theo phương thức thanh toán nào
    public long InstructorPaymentMethodId { get; set; }

    public decimal Amount { get; set; }
    
    public PayoutStatus Status { get; set; } = PayoutStatus.Pending;

    public DateTime? ProcessedAt { get; set; }
    public string? AdminNote { get; set; } // Ghi chú của admin (lý do từ chối, mã GD...)

    // Navigation
    [ForeignKey("InstructorId")]
    public virtual AppUser Instructor { get; set; } = null!;

    [ForeignKey("InstructorPaymentMethodId")]
    public virtual InstructorPaymentMethod PaymentMethod { get; set; } = null!;
}


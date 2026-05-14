using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class PayoutRequest : BaseEntity
{
    public long InstructorId { get; set; }
    public long InstructorPaymentMethodId { get; set; }
    public decimal Amount { get; set; }
    public Domain.Enums.PayoutStatus Status { get; set; }
    public string? AdminNote { get; set; }
    public string? TransactionId { get; set; } // External payout transaction ID
    public string BankName { get; set; } = string.Empty;
    public string AccountNumber { get; set; } = string.Empty;
    public string AccountName { get; set; } = string.Empty;
    public DateTime? ProcessedAt { get; set; }

    // Navigation properties
    public virtual AppUser Instructor { get; set; } = null!;
    public virtual InstructorPaymentMethod InstructorPaymentMethod { get; set; } = null!;
}


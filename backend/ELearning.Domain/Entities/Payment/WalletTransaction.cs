using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class WalletTransaction : BaseEntity
{
    public long WalletId { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal Amount { get; set; }
    
    public TransactionType Type { get; set; }
    public TransactionStatus Status { get; set; }
    
    public long? ReferenceId { get; set; } // OrderId or PayoutRequestId
    public string? ReferenceType { get; set; } // "Order" or "Payout"
    
    public string? Note { get; set; }

    // Navigation properties
    [ForeignKey("WalletId")]
    public virtual InstructorWallet Wallet { get; set; } = null!;
}

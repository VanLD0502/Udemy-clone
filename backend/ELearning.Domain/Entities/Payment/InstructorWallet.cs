using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class InstructorWallet : BaseEntity
{
    public long InstructorId { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal Balance { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal PendingBalance { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalEarned { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalWithdrawn { get; set; } = 0;

    // Navigation properties
    [ForeignKey("InstructorId")]
    public virtual AppUser Instructor { get; set; } = null!;
    public virtual ICollection<WalletTransaction> Transactions { get; set; } = new List<WalletTransaction>();
}

using ELearning.Domain.Common;
using ELearning.Domain.Enums;
using System.ComponentModel.DataAnnotations.Schema;

namespace ELearning.Domain.Entities;

public class InstructorPaymentMethod : BaseEntity
{
    public long InstructorId { get; set; }
    public PayoutProvider Provider { get; set; }
    
    // Account Number or PayPal Email or Stripe ID
    public string ProviderValue { get; set; } = string.Empty;
    
    // Bank Name or extra details
    public string ProviderDetail { get; set; } = string.Empty;
    
    public string AccountHolderName { get; set; } = string.Empty;
    
    public bool IsDefault { get; set; } = false;
    public bool IsVerified { get; set; } = false;

    [ForeignKey("InstructorId")]
    public virtual AppUser Instructor { get; set; } = null!;
}


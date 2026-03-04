using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Models.Entities.Courses;

public class Payment : BaseEntity
{
    public string UserId { get; set; } = null!;
    public string CourseId { get; set; } = null!;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = null!;
    public string PaymentMethod { get; set; } = null!;
    public PaymentStatus PaymentStatus { get; set; }
    public string TransactionId { get; set; } = null!;
    public string PaymentGatewayResponse { get; set; } = "{}";
}

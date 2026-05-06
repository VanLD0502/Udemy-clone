namespace ELearning.Application.Features.Payments.DTOs;

public class PaymentRecord
{
    public int Id { get; set; }
    public long OrderId { get; set; } = 0; // PayPal order id
    public long UserId { get; set; }
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public string RawResponse { get; set; } = "";
    public string Provider { get; set; } = string.Empty;
    public string TransactionId { get; set; } = string.Empty;
    public bool Success { get; set; }
}





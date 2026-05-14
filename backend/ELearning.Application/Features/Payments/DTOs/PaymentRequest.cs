namespace ELearning.Application.Features.Payments.DTOs;

public class PaymentRequest
{
    public long OrderId { get; init; }
    public decimal Amount { get; init; }
    public string Currency { get; init; } = "USD";
    public string ProviderKey { get; init; } = string.Empty;
    public string StripeMethodId { get; init; } = string.Empty; // dùng cho Stripe khi đã tokenize phía client
    public string IpAddress { get; init; } = string.Empty;  // dùng cho VNPay
}




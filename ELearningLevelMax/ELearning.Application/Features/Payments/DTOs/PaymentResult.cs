namespace ELearning.Application.Features.Payments.DTOs;

public class PaymentResult
{
    public bool Success { get; init; }
    public string OrderId { get; init; } = string.Empty;
    public string TransactionId { get; init; } = string.Empty;
    public string? RedirectUrl { get; init; }       // VNPay, PayPal cần redirect
    public string? ErrorMessage { get; init; }
    public string ProviderKey { get; init; } = string.Empty;

    public string RequiredActionSecret { get; set; } = string.Empty; // Stripe có thể yêu cầu thêm action (3DSecure), lưu secret để sau này Webhook gọi lại
    public bool NeedsAction => !string.IsNullOrEmpty(RequiredActionSecret);

    public static PaymentResult Ok(string txnId, string providerKey, string? redirectUrl = null)
        => new() { Success = true, TransactionId = txnId, ProviderKey = providerKey, RedirectUrl = redirectUrl };

    public static PaymentResult Fail(string error, string providerKey)
        => new() { Success = false, ErrorMessage = error, ProviderKey = providerKey };

    public static PaymentResult RequiresAction(string clientSecret, string transactionId)
    => new()
    {
        Success = true,
        RequiredActionSecret = clientSecret,
        TransactionId = transactionId
    };
}




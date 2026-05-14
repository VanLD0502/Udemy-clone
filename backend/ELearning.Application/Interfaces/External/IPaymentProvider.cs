using ELearning.Application.Features.Payments.DTOs;

// PaymentDemo.Core/Interfaces/IPaymentProvider.cs



namespace ELearning.Application.Interfaces;

public interface IPaymentProvider
{
    /// <summary>Key dùng để router chọn đúng provider, VD: "paypal", "card", "vnpay"</summary>
    string ProviderKey { get; }
    Task<PaymentResult> ProcessAsync(PaymentRequest request, CancellationToken ct = default);

    /// <summary>Xử lý callback/webhook từ payment gateway</summary>
    Task<PaymentResult> HandleCallbackAsync(IReadOnlyDictionary<string, string> callbackParams, CancellationToken ct = default);

    /// <summary>Xử lý IPN (Instant Payment Notification) từ payment gateway</summary>
    Task<PaymentResult> HandleIpnAsync(IReadOnlyDictionary<string, string> ipnParams, CancellationToken ct = default);

    /// <summary>Lấy thông tin hiển thị của phương thức thanh toán (bao gồm quy đổi tiền tệ thực tế)</summary>
    PaymentMethodInfo GetPaymentMethodInfo(decimal amount, string currency);

    /// <summary>Xác thực chữ ký webhook thủ công (dành cho PayPal/Stripe)</summary>
    Task<bool> VerifyWebhookSignatureAsync(string body, string? authAlgo, string? certUrl, string? transmissionId, string? transmissionSig, string? transmissionTime, string? webhookId, CancellationToken ct = default);
}





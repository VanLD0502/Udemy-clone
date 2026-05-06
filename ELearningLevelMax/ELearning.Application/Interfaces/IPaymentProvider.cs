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
}





using ELearning.Application.Features.Payments.DTOs;
using ELearning.Application.Interfaces;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace ELearning.Infrastructure.Services
{
    public class MockProvider : IPaymentProvider
    {
        public string ProviderKey => "mock";

        public Task<PaymentResult> ProcessAsync(PaymentRequest request, CancellationToken ct = default)
        {
            // Trả về URL điều hướng đến trang giả lập thanh toán trên Frontend
            // Lưu ý: Port 5173 là port mặc định của Vite
            var redirectUrl = $"/payment/mock?orderId={request.OrderId}&amount={request.Amount}&currency={request.Currency}";
            
            return Task.FromResult(PaymentResult.Ok(
                txnId: "MOCK_PENDING_" + System.Guid.NewGuid().ToString("N").ToUpper()[..10],
                providerKey: ProviderKey,
                redirectUrl: redirectUrl
            ));
        }

        public Task<PaymentResult> HandleCallbackAsync(IReadOnlyDictionary<string, string> callbackParams, CancellationToken ct = default)
        {
            return Task.FromResult(PaymentResult.Ok(
                txnId: "MOCK_CALLBACK_" + System.Guid.NewGuid().ToString("N"),
                providerKey: ProviderKey
            ));
        }

        public Task<PaymentResult> HandleIpnAsync(IReadOnlyDictionary<string, string> ipnParams, CancellationToken ct = default)
        {
            return Task.FromResult(PaymentResult.Ok(
                txnId: "MOCK_IPN_" + System.Guid.NewGuid().ToString("N"),
                providerKey: ProviderKey
            ));
        }

        public Task<bool> VerifyWebhookSignatureAsync(string body, string? authAlgo, string? certUrl, string? transmissionId, string? transmissionSig, string? transmissionTime, string? webhookId, CancellationToken ct = default)
        {
            return Task.FromResult(true);
        }

        public PaymentMethodInfo GetPaymentMethodInfo(decimal amount, string currency)
        {
            return new PaymentMethodInfo
            {
                ProviderKey = ProviderKey,
                DisplayName = "Thanh toán giả lập (Test)",
                IsSupported = true,
                OriginalAmount = amount,
                OriginalCurrency = currency,
                ConvertedAmount = amount,
                ConvertedCurrency = currency,
                ExchangeRate = 1,
                Description = "Chế độ dành cho nhà phát triển. Không trừ tiền thật."
            };
        }
    }
}

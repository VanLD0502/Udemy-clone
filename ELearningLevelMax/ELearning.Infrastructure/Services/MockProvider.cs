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
            // Trả về thành công ngay lập tức
            return Task.FromResult(PaymentResult.Ok(
                txnId: "MOCK_TRANSACTION_" + System.Guid.NewGuid().ToString("N"),
                providerKey: ProviderKey
            ));
        }

        public Task<PaymentResult> HandleCallbackAsync(IReadOnlyDictionary<string, string> callbackParams, CancellationToken ct = default)
        {
            return Task.FromResult(PaymentResult.Ok(
                txnId: "MOCK_CALLBACK_" + System.Guid.NewGuid().ToString("N"),
                providerKey: ProviderKey
            ));
        }
    }
}






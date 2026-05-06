using ELearning.Application.Features.Payments.DTOs;
using ELearning.Application.Interfaces;
// PaymentDemo.Infrastructure/Providers/StripeCardProvider.cs
using ELearning.Application.Common.Extensions;
using Microsoft.Extensions.Configuration;
using Stripe;

namespace PaymentDemo.Infrastructure.Providers;

public class StripeCardProvider : IPaymentProvider
{
    public string ProviderKey => "card";

    private readonly IConfiguration _config;

    public StripeCardProvider(IConfiguration config)
    {
        _config = config;
        StripeConfiguration.ApiKey = config["Stripe:SecretKey"];
    }
    public async Task<PaymentResult> ProcessAsync(PaymentRequest request, CancellationToken ct = default)
    {
        try
        {
            var piOptions = new PaymentIntentCreateOptions
            {
                Amount = RoundingExtensions.CalculateStripeAmount(request.Amount, request.Currency),
                Currency = request.Currency.ToLower(),

                PaymentMethodTypes = new List<string> { "card" }, // 👈 QUAN TRỌNG

                PaymentMethodOptions = new PaymentIntentPaymentMethodOptionsOptions
                {
                    Card = new PaymentIntentPaymentMethodOptionsCardOptions
                    {
                        RequestThreeDSecure = "any" // 👈 ép OTP
                    }
                },

                Metadata = new Dictionary<string, string>
                {
                    { "OrderId", request.OrderId.ToString() },
                }
            };

            var piService = new PaymentIntentService();
            var intent = await piService.CreateAsync(piOptions, cancellationToken: ct);

            // Trả về ClientSecret để Frontend sử dụng confirmCardPayment
            return PaymentResult.RequiresAction(intent.ClientSecret, intent.Id);
        }
        catch (StripeException ex)
        {
            Console.WriteLine($"Stripe error: {ex.Message}");
            return PaymentResult.Fail(ex.Message, ProviderKey);
        }
    }
    //Hàm này sẽ không được gọi đối với thanh toán thẻ, vì chúng được xử lý đồng bộ trên frontend bằng Stripe.js
    public Task<PaymentResult> HandleCallbackAsync(IReadOnlyDictionary<string, string> callbackParams, CancellationToken ct = default)
    {
        Console.WriteLine("StripeCardProvider received callback (this should not happen for card payments, as they are handled synchronously on the frontend).");
        return Task.FromResult(PaymentResult.Fail("Card payments are synchronous — no callback needed.", ProviderKey));
    }
}





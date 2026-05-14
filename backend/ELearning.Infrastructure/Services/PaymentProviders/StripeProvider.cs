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

    public Task<PaymentResult> HandleIpnAsync(IReadOnlyDictionary<string, string> ipnParams, CancellationToken ct = default)
    {
        return Task.FromResult(PaymentResult.Fail("Stripe uses webhooks via separate controller, not HandleIpnAsync.", ProviderKey));
    }

    public Task<bool> VerifyWebhookSignatureAsync(string body, string? authAlgo, string? certUrl, string? transmissionId, string? transmissionSig, string? transmissionTime, string? webhookId, CancellationToken ct = default)
    {
        return Task.FromResult(false);
    }

    public PaymentMethodInfo GetPaymentMethodInfo(decimal amount, string currency)
    {
        return new PaymentMethodInfo
        {
            ProviderKey = ProviderKey,
            DisplayName = "Credit Card (Stripe)",
            Icon = "https://checkout.stripe.dev/img/checkout/credit-cards.png",
            OriginalAmount = amount,
            OriginalCurrency = currency.ToUpper(),
            ConvertedAmount = amount, // Stripe hỗ trợ hầu hết các loại tiền tệ bao gồm cả VND
            ConvertedCurrency = currency.ToUpper(),
            ExchangeRate = 1,
            Description = "Thanh toán an toàn qua thẻ Visa/Mastercard/JCB."
        };
    }
}





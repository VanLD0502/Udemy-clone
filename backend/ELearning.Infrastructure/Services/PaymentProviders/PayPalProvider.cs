using ELearning.Application.Features.Payments.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.Common;
using ELearning.Application.Common.DTOs;
// PaymentDemo.Infrastructure/Providers/PayPalProvider.cs
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
namespace PaymentDemo.Infrastructure.Providers;

public class PayPalProvider : IPaymentProvider
{
    public string ProviderKey => "paypal";
    private readonly HttpClient _httpClient;
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IConfiguration _config;

    // Giả lập tỉ giá thị trường thực tế (không phải tỉ giá hệ thống)
    private const decimal VndToUsdMarketRate = 25500m;

    private static readonly HashSet<string> SupportedCurrencies = new()
    {
        "USD", "EUR", "GBP", "JPY", "AUD", "CAD", "SGD", "CHF", "HKD", "NZD"
    };


    public PayPalProvider(HttpClient httpClient, IConfiguration config, IHttpContextAccessor httpContextAccessor)
    {
        _httpClient = httpClient;
        _config = config;
        _httpContextAccessor = httpContextAccessor;
        // Cấu hình BaseAddress tùy theo Mode
        var baseUrl = config["PayPal:Mode"] == "live"
            ? "https://api-m.paypal.com"
            : "https://api-m.sandbox.paypal.com";
        _httpClient.BaseAddress = new Uri(baseUrl);
    }

    private async Task<string> GetAccessTokenAsync(CancellationToken ct)
    {
        var clientId = _config["PayPal:ClientId"];
        var secret = _config["PayPal:Secret"];
        var auth = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{clientId}:{secret}"));

        var content = new FormUrlEncodedContent(new[] { new KeyValuePair<string, string>("grant_type", "client_credentials") });

        var request = new HttpRequestMessage(HttpMethod.Post, "/v1/oauth2/token") { Content = content };
        request.Headers.Authorization = new AuthenticationHeaderValue("Basic", auth);

        var response = await _httpClient.SendAsync(request, ct);
        var result = await response.Content.ReadFromJsonAsync<PayPalTokenResponse>(cancellationToken: ct);
        return result?.AccessToken ?? throw new Exception("Could not get PayPal access token.");
    }

    public async Task<PaymentResult> ProcessAsync(PaymentRequest request, CancellationToken ct = default)
    {
        var token = await GetAccessTokenAsync(ct);
        Console.WriteLine($"PayPal Access Token: {token}");
        _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var httpRequest = _httpContextAccessor.HttpContext?.Request;
        var rqReturnUrl = $"{httpRequest!.Scheme}://{httpRequest.Host}/api/checkout/paypal/callback";
        
        // Sử dụng logic quy đổi đồng nhất
        var paymentInfo = GetPaymentMethodInfo(request.Amount, request.Currency);
        var currency = paymentInfo.ConvertedCurrency;
        var amountValue = paymentInfo.ConvertedAmount;

        var body = new
        {
            intent = "CAPTURE",
            purchase_units = new[] {
                new {
                    reference_id = request.OrderId.ToString(),
                    custom_id = request.OrderId.ToString(), // Dùng để nhận diện trong Webhook
                    amount = new { currency_code = currency, value = amountValue.ToString("F2", System.Globalization.CultureInfo.InvariantCulture) }
                }
            },
            application_context = new
            {
                return_url = rqReturnUrl + "?orderId=" + request.OrderId,
                cancel_url = rqReturnUrl + "?canceled=true"
            }
        };

        var response = await _httpClient.PostAsJsonAsync("/v2/checkout/orders", body, ct);

        var responseContent = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            Console.WriteLine("--- PAYPAL ERROR DETAILS ---");
            Console.WriteLine(responseContent);
            Console.WriteLine("----------------------------");
            return PaymentResult.Fail($"PayPal Error 422: Check Console for details", ProviderKey);
        }
        var order = await response.Content.ReadFromJsonAsync<PayPalOrderDto>(cancellationToken: ct);
        var approveUrl = order?.Links?.FirstOrDefault(l => l.Rel == "approve")?.Href;

        return approveUrl is not null
            ? PaymentResult.Ok(order!.Id, ProviderKey, approveUrl)
            : PaymentResult.Fail("No approval URL from PayPal", ProviderKey);
    }

    public async Task<PaymentResult> HandleCallbackAsync(IReadOnlyDictionary<string, string> callbackParams, CancellationToken ct = default)
    {
        if (!callbackParams.TryGetValue("token", out var payPalOrderId))
            return PaymentResult.Fail("Missing PayPal token", ProviderKey);

        var token = await GetAccessTokenAsync(ct);
        _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var content = new StringContent("{}", System.Text.Encoding.UTF8, "application/json");
        var response = await _httpClient.PostAsync($"/v2/checkout/orders/{payPalOrderId}/capture", content, ct);

        if (!response.IsSuccessStatusCode)
        {
            var error = await response.Content.ReadAsStringAsync();
            Console.WriteLine($"CAPTURE FAILED: {response.StatusCode} - {error}");
            return PaymentResult.Fail($"PayPal Capture Error: {response.StatusCode}", ProviderKey);
        }

        var order = await response.Content.ReadFromJsonAsync<PayPalOrderDto>(cancellationToken: ct);

        return order?.Status == "COMPLETED"
            ? PaymentResult.Ok(order.Id, ProviderKey)
            : PaymentResult.Fail($"PayPal order status: {order?.Status}", ProviderKey);
    }

    public Task<PaymentResult> HandleIpnAsync(IReadOnlyDictionary<string, string> ipnParams, CancellationToken ct = default)
    {
        return Task.FromResult(PaymentResult.Fail("IPN not supported for PayPal, use Webhook instead.", ProviderKey));
    }

    public PaymentMethodInfo GetPaymentMethodInfo(decimal amount, string currency)
    {
        var info = new PaymentMethodInfo
        {
            ProviderKey = ProviderKey,
            DisplayName = "PayPal",
            Icon = "https://www.paypalobjects.com/webstatic/mktg/logo/pp_cc_mark_37x23.jpg",
            OriginalAmount = amount,
            OriginalCurrency = currency.ToUpper(),
            Description = "Thanh toán quốc tế an toàn qua thẻ tín dụng hoặc tài khoản PayPal."
        };

        if (SupportedCurrencies.Contains(currency.ToUpper()))
        {
            info.ConvertedAmount = amount;
            info.ConvertedCurrency = currency.ToUpper();
            info.ExchangeRate = 1;
        }
        else
        {
            // Mặc định quy đổi sang USD nếu không hỗ trợ trực tiếp (ví dụ VND -> USD)
            info.ConvertedAmount = Math.Round(amount / VndToUsdMarketRate, 2);
            if (info.ConvertedAmount <= 0) info.ConvertedAmount = 0.01m;
            
            info.ConvertedCurrency = "USD";
            info.ExchangeRate = VndToUsdMarketRate;
            info.Message = $"PayPal không hỗ trợ thanh toán trực tiếp bằng {currency}. " +
                           $"Số tiền đã được quy đổi sang {info.ConvertedCurrency} theo tỉ giá thị trường (~{VndToUsdMarketRate:N0} VND/USD).";
        }

        return info;
    }

    public async Task<bool> VerifyWebhookSignatureAsync(HttpContext context, string? webhookId)
    {
        if (string.IsNullOrEmpty(webhookId)) return true; // Tạm thời bỏ qua nếu chưa config

        var headers = context.Request.Headers;
        context.Request.EnableBuffering();
        var body = await new StreamReader(context.Request.Body).ReadToEndAsync();
        context.Request.Body.Position = 0;

        return await VerifyWebhookSignatureAsync(
            body,
            headers["PAYPAL-AUTH-ALGO"],
            headers["PAYPAL-CERT-URL"],
            headers["PAYPAL-TRANSMISSION-ID"],
            headers["PAYPAL-TRANSMISSION-SIG"],
            headers["PAYPAL-TRANSMISSION-TIME"],
            webhookId,
            context.RequestAborted);
    }

    public async Task<bool> VerifyWebhookSignatureAsync(
        string body,
        string? authAlgo,
        string? certUrl,
        string? transmissionId,
        string? transmissionSig,
        string? transmissionTime,
        string? webhookId,
        CancellationToken ct = default)
    {
        if (string.IsNullOrEmpty(webhookId)) return true;

        var token = await GetAccessTokenAsync(ct);
        _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var verificationRequest = new
        {
            auth_algo = authAlgo,
            cert_url = certUrl,
            transmission_id = transmissionId,
            transmission_sig = transmissionSig,
            transmission_time = transmissionTime,
            webhook_id = webhookId,
            webhook_event = System.Text.Json.JsonSerializer.Deserialize<object>(body)
        };

        var response = await _httpClient.PostAsJsonAsync("/v1/notifications/verify-webhook-signature", verificationRequest, ct);
        if (!response.IsSuccessStatusCode) return false;

        var result = await response.Content.ReadFromJsonAsync<PayPalVerificationResponse>(cancellationToken: ct);
        return result?.VerificationStatus == "SUCCESS";
    }
}

public class PayPalVerificationResponse
{
    public string VerificationStatus { get; set; } = string.Empty;
}






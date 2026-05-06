using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using ELearning.Application.Interfaces;
using ELearning.Domain.Common;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;

namespace ELearning.Infrastructure.Services;

public class PayPalService : IPayPalService
{
    private readonly HttpClient _http;
    private readonly PayPalSettings _settings;
    private readonly JsonSerializerOptions _jsonOpt = new() { PropertyNameCaseInsensitive = true };

    public PayPalService(HttpClient http, IOptions<PayPalSettings> opts)
    {
        _http = http;
        _settings = opts.Value;
        _http.BaseAddress = new Uri(_settings.BaseUrl);
    }

    public async Task<string> GetAccessTokenAsync()
    {
        var clientId = _settings.ClientId;
        var secret = _settings.Secret;
        var auth = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{clientId}:{secret}"));
        using var req = new HttpRequestMessage(HttpMethod.Post, "/v1/oauth2/token");
        req.Headers.Authorization = new AuthenticationHeaderValue("Basic", auth);
        req.Content = new FormUrlEncodedContent(new Dictionary<string, string> { ["grant_type"] = "client_credentials" });

        var rsp = await _http.SendAsync(req);
        rsp.EnsureSuccessStatusCode();
        using var stream = await rsp.Content.ReadAsStreamAsync();
        var doc = await JsonDocument.ParseAsync(stream);
        if (doc.RootElement.TryGetProperty("access_token", out var t))
            return t.GetString() ?? throw new Exception("no token");
        throw new Exception("Failed to get access token");
    }

    public async Task<JsonDocument> CreateOrderAsync(decimal amount, string currency, string returnUrl, string cancelUrl)
    {
        var token = await GetAccessTokenAsync();
        var url = "/v2/checkout/orders";
        var payload = new
        {
            intent = "CAPTURE",
            purchase_units = new[] {
                new {
                    amount = new {
                        currency_code = currency,
                        value = amount.ToString("F2")
                    }
                }
            },
            application_context = new
            {
                return_url = returnUrl,
                cancel_url = cancelUrl
            }
        };
        var req = new HttpRequestMessage(HttpMethod.Post, url);
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        req.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
        var rsp = await _http.SendAsync(req);
        var s = await rsp.Content.ReadAsStringAsync();
        rsp.EnsureSuccessStatusCode();
        return JsonDocument.Parse(s);
    }

    public async Task<JsonDocument> CaptureOrderAsync(string orderId)
    {
        var token = await GetAccessTokenAsync();
        var url = $"/v2/checkout/orders/{orderId}/capture";
        var req = new HttpRequestMessage(HttpMethod.Post, url);
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        // body can be empty
        req.Content = new StringContent("{}", Encoding.UTF8, "application/json");
        var rsp = await _http.SendAsync(req);
        var s = await rsp.Content.ReadAsStringAsync();

        if (!rsp.IsSuccessStatusCode)
            throw new Exception($"Capture failed: {rsp.StatusCode} {s}");
        return JsonDocument.Parse(s);
    }

    public async Task<bool> VerifyWebhookSignatureAsync(HttpRequest request, string body)
    {
        var transmissionId = request.Headers["Paypal-Transmission-Id"].FirstOrDefault() ?? request.Headers["PAYPAL-TRANSMISSION-ID"].FirstOrDefault();
        var transmissionTime = request.Headers["Paypal-Transmission-Time"].FirstOrDefault() ?? request.Headers["PAYPAL-TRANSMISSION-TIME"].FirstOrDefault();
        var certUrl = request.Headers["Paypal-Cert-Url"].FirstOrDefault() ?? request.Headers["PAYPAL-CERT-URL"].FirstOrDefault();
        var authAlgo = request.Headers["Paypal-Auth-Algo"].FirstOrDefault() ?? request.Headers["PAYPAL-AUTH-ALGO"].FirstOrDefault();
        var transmissionSig = request.Headers["Paypal-Transmission-Sig"].FirstOrDefault() ?? request.Headers["PAYPAL-TRANSMISSION-SIG"].FirstOrDefault();
        var webhookId = "<YOUR_REGISTERED_WEBHOOK_ID>"; // you must store your webhook id when you create it in PayPal dev dashboard

        var token = await GetAccessTokenAsync();
        var payload = new
        {
            transmission_id = transmissionId,
            transmission_time = transmissionTime,
            cert_url = certUrl,
            auth_algo = authAlgo,
            transmission_sig = transmissionSig,
            webhook_id = webhookId,
            webhook_event = JsonSerializer.Deserialize<JsonElement>(body)
        };

        var req = new HttpRequestMessage(HttpMethod.Post, "/v1/notifications/verify-webhook-signature");
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        req.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
        var rsp = await _http.SendAsync(req);
        var s = await rsp.Content.ReadAsStringAsync();
        if (!rsp.IsSuccessStatusCode) return false;
        var doc = JsonDocument.Parse(s);
        return doc.RootElement.GetProperty("verification_status").GetString() == "SUCCESS";
    }
}

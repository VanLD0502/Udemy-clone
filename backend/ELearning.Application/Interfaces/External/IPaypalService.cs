


using System.Text.Json;
using Microsoft.AspNetCore.Http;
namespace ELearning.Application.Interfaces;

public interface IPayPalService
{
    Task<string> GetAccessTokenAsync();
    Task<JsonDocument> CreateOrderAsync(decimal amount, string currency, string returnUrl, string cancelUrl);
    Task<JsonDocument> CaptureOrderAsync(string orderId);
    Task<bool> VerifyWebhookSignatureAsync(HttpRequest request, string body);
}

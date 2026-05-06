using ELearning.Application.Features.Payments.DTOs;
using ELearning.Application.Interfaces;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;

public class VNPayProvider : IPaymentProvider
{
    public string ProviderKey => "vnpay";

    private readonly string _tmnCode;
    private readonly string _hashSecret;
    private readonly string _paymentUrl;
    private readonly string _returnUrl;

    public VNPayProvider(IConfiguration config)
    {
        _tmnCode = config["VNPay:TmnCode"]!;
        _hashSecret = config["VNPay:HashSecret"]!;
        _paymentUrl = config["VNPay:PaymentUrl"]!;
        _returnUrl = config["VNPay:ReturnUrl"]!;
    }

    public Task<PaymentResult> ProcessAsync(PaymentRequest request, CancellationToken ct = default)
    {
        var vnpParams = new Dictionary<string, string>
        {
            ["vnp_Version"] = "2.1.0",
            ["vnp_Command"] = "pay",
            ["vnp_TmnCode"] = _tmnCode,
            ["vnp_Amount"] = ((long)(request.Amount * 100)).ToString(),
            ["vnp_CurrCode"] = "VND",
            ["vnp_TxnRef"] = request.OrderId.ToString(),
            ["vnp_OrderInfo"] = $"Thanh toan don hang {request.OrderId}",
            ["vnp_OrderType"] = "other",
            ["vnp_Locale"] = "vn",
            ["vnp_ReturnUrl"] = _returnUrl,
            ["vnp_IpAddr"] = request.IpAddress,
            ["vnp_CreateDate"] = DateTime.UtcNow.AddHours(7).ToString("yyyyMMddHHmmss"),
            ["vnp_ExpireDate"] = DateTime.UtcNow.AddHours(7).AddMinutes(15).ToString("yyyyMMddHHmmss"),
        };

        // 🔥 RAW DATA (CHUẨN VNPay)
        var rawData = BuildHashData(vnpParams);

        var signature = HmacSha512(_hashSecret, rawData);

        // 🔥 QUERY STRING
        var query = BuildQueryString(vnpParams);

        var redirectUrl = $"{_paymentUrl}?{query}&vnp_SecureHash={signature}";

        // DEBUG
        Console.WriteLine("==== CREATE ====");
        Console.WriteLine(rawData);
        Console.WriteLine(signature);

        return Task.FromResult(PaymentResult.Ok(
            vnpParams["vnp_TxnRef"], ProviderKey, redirectUrl));
    }

    public Task<PaymentResult> HandleCallbackAsync(
        IReadOnlyDictionary<string, string> callbackParams, CancellationToken ct = default)
    {
        return Task.FromResult(VerifySignature(callbackParams));
    }

    public Task<PaymentResult> HandleIpnAsync(
        IReadOnlyDictionary<string, string> ipnParams, CancellationToken ct = default)
    {
        return Task.FromResult(VerifySignature(ipnParams));
    }

    private PaymentResult VerifySignature(IReadOnlyDictionary<string, string> p)
    {
        if (!p.TryGetValue("vnp_SecureHash", out var receivedHash))
            return PaymentResult.Fail("Missing SecureHash", ProviderKey);

        var filtered = p
            .Where(kv => kv.Key != "vnp_SecureHash" && kv.Key != "vnp_SecureHashType")
            .ToDictionary(kv => kv.Key, kv => kv.Value);

        var rawData = BuildHashData(filtered);
        var expectedHash = HmacSha512(_hashSecret, rawData);

        // DEBUG
        Console.WriteLine("==== CALLBACK ====");
        Console.WriteLine(rawData);
        Console.WriteLine("EXPECTED: " + expectedHash);
        Console.WriteLine("RECEIVED: " + receivedHash);

        if (!string.Equals(expectedHash, receivedHash, StringComparison.OrdinalIgnoreCase))
            return PaymentResult.Fail("Invalid signature", ProviderKey);

        var responseCode = p.GetValueOrDefault("vnp_ResponseCode");
        var transactionNo = p.GetValueOrDefault("vnp_TransactionNo", "");

        return responseCode == "00"
            ? PaymentResult.Ok(transactionNo, ProviderKey)
            : PaymentResult.Fail($"VNPay error: {responseCode}", ProviderKey);
    }

    // ✅ Encode chuẩn VNPay (space = +)
    private static string VnPayEncode(string input)
    {
        return Uri.EscapeDataString(input).Replace("%20", "+");
    }

    // ✅ Build chuỗi để ký
    private static string BuildHashData(Dictionary<string, string> data)
    {
        return string.Join("&",
            data
                .Where(kv => !string.IsNullOrEmpty(kv.Value))
                .OrderBy(kv => kv.Key, StringComparer.Ordinal)
                .Select(kv => $"{kv.Key}={VnPayEncode(kv.Value)}"));
    }

    // ✅ Build query redirect
    private static string BuildQueryString(Dictionary<string, string> data)
    {
        return string.Join("&",
            data
                .OrderBy(kv => kv.Key, StringComparer.Ordinal)
                .Select(kv => $"{kv.Key}={VnPayEncode(kv.Value)}"));
    }

    private static string HmacSha512(string key, string data)
    {
        using var hmac = new HMACSHA512(Encoding.UTF8.GetBytes(key));
        return Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(data))).ToLower();
    }
}





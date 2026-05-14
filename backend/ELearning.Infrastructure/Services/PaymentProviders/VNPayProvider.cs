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

    private const decimal UsdToVndMarketRate = 25400m;

    public VNPayProvider(IConfiguration config)
    {
        _tmnCode = config["VNPay:TmnCode"]!;
        _hashSecret = config["VNPay:HashSecret"]!;
        _paymentUrl = config["VNPay:PaymentUrl"]!;
        _returnUrl = config["VNPay:ReturnUrl"]!;
    }

    public Task<PaymentResult> ProcessAsync(PaymentRequest request, CancellationToken ct = default)
    {
        var paymentInfo = GetPaymentMethodInfo(request.Amount, request.Currency);
        var amountValue = paymentInfo.ConvertedAmount;

        var clientIp = request.IpAddress;
        if (string.IsNullOrEmpty(clientIp) || clientIp == "127.0.0.1" || clientIp == "::1")
        {
            clientIp = "13.160.92.202";
        }

        var vnpParams = new Dictionary<string, string>
        {
            ["vnp_Version"] = "2.1.0",
            ["vnp_Command"] = "pay",
            ["vnp_TmnCode"] = _tmnCode,
            ["vnp_Amount"] = ((long)(amountValue * 100)).ToString(),
            ["vnp_CurrCode"] = "VND",
            ["vnp_TxnRef"] = request.OrderId.ToString(),
            ["vnp_OrderInfo"] = $"Thanh toan don hang {request.OrderId}",
            ["vnp_OrderType"] = "other",
            ["vnp_Locale"] = "vn",
            ["vnp_ReturnUrl"] = _returnUrl,
            ["vnp_IpAddr"] = clientIp,
            ["vnp_CreateDate"] = DateTime.UtcNow.AddHours(7).ToString("yyyyMMddHHmmss"),
            ["vnp_ExpireDate"] = DateTime.UtcNow.AddHours(7).AddMinutes(15).ToString("yyyyMMddHHmmss"),
        };

        // 🔥 FIX: Trong VNPay 2.1.0, chuỗi băm PHẢI dùng giá trị đã URLEncode
        var query = string.Join("&",
            vnpParams
                .OrderBy(kv => kv.Key, StringComparer.Ordinal)
                .Select(kv => $"{kv.Key}={VnPayEncode(kv.Value)}"));

        var signature = HmacSha512(_hashSecret, query);

        var redirectUrl = $"{_paymentUrl}?{query}&vnp_SecureHash={signature}";

        // 🔥 LOGGING FOR DEBUGGING
        Console.WriteLine("\n**************************************************");
        Console.WriteLine("DEBUG VNPAY REQUEST:");
        Console.WriteLine($"TmnCode: {_tmnCode}");
        Console.WriteLine($"ReturnUrl: {_returnUrl}");
        Console.WriteLine($"Hash Data (Encoded): {query}");
        Console.WriteLine($"Generated Signature: {signature}");
        Console.WriteLine($"FULL REDIRECT URL: {redirectUrl}");
        Console.WriteLine("**************************************************\n");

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

        // 🔥 FIX: Khi verify callback cũng phải dùng giá trị đã URLEncode
        var rawDataToHash = string.Join("&",
            filtered
                .OrderBy(kv => kv.Key, StringComparer.Ordinal)
                .Select(kv => $"{kv.Key}={VnPayEncode(kv.Value)}"));

        var expectedHash = HmacSha512(_hashSecret, rawDataToHash);

        if (!string.Equals(expectedHash, receivedHash, StringComparison.OrdinalIgnoreCase))
            return PaymentResult.Fail("Invalid signature", ProviderKey);

        var responseCode = p.GetValueOrDefault("vnp_ResponseCode");
        var transactionNo = p.GetValueOrDefault("vnp_TransactionNo", "");

        return responseCode == "00"
            ? PaymentResult.Ok(transactionNo, ProviderKey)
            : PaymentResult.Fail($"VNPay error: {responseCode}", ProviderKey);
    }

    private static string VnPayEncode(string input)
    {
        return Uri.EscapeDataString(input).Replace("%20", "+");
    }

    private static string HmacSha512(string key, string data)
    {
        using var hmac = new HMACSHA512(Encoding.UTF8.GetBytes(key));
        return Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(data))).ToUpper();
    }

    public PaymentMethodInfo GetPaymentMethodInfo(decimal amount, string currency)
    {
        var info = new PaymentMethodInfo
        {
            ProviderKey = ProviderKey,
            DisplayName = "VNPay (ATM / QR Code)",
            Icon = "https://vnpay.vn/wp-content/uploads/2020/07/Logo-VNPAY-QR.png",
            OriginalAmount = amount,
            OriginalCurrency = currency.ToUpper(),
            Description = "Thanh toán qua ứng dụng ngân hàng, thẻ ATM hoặc QR code."
        };

        if (currency.ToUpper() == "VND")
        {
            info.ConvertedAmount = amount;
            info.ConvertedCurrency = "VND";
            info.ExchangeRate = 1;
        }
        else
        {
            info.ConvertedAmount = Math.Round(amount * UsdToVndMarketRate, 0);
            info.ConvertedCurrency = "VND";
            info.ExchangeRate = UsdToVndMarketRate;
            info.Message = $"VNPay chỉ hỗ trợ thanh toán bằng VND. Số tiền đã được quy đổi từ {currency} sang VND.";
        }

        return info;
    }

    public Task<bool> VerifyWebhookSignatureAsync(string body, string? authAlgo, string? certUrl, string? transmissionId, string? transmissionSig, string? transmissionTime, string? webhookId, CancellationToken ct = default)
    {
        return Task.FromResult(false);
    }
}

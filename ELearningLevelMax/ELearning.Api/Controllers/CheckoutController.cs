// PaymentDemo.API/Controllers/CheckoutController.cs
using ELearning.Application.DTOs.Payment;
using ELearning.Application.DTOs.Paypal;
using ELearning.Application.Features.Payments.Commands.CreateOrder;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using Hangfire;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using PaymentDemo.Core.Services;

[ApiController]
[Route("api/[controller]")]
public class CheckoutController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly PaymentStrategyRouter _router;
    public CheckoutController(IMediator mediator, PaymentStrategyRouter router)
    {
        _mediator = mediator;
        _router = router;
    }

    // GET api/checkout/providers  — trả danh sách provider cho frontend
    [HttpGet("providers")]
    public IActionResult GetProviders()
        => Ok(_router.AvailableProviders);

    // POST api/checkout/pay
    // [HttpPost("pay")]
    // public async Task<IActionResult> Pay([FromBody] PaymentRequestDto dto)
    // {
    //     var request = new PaymentRequest
    //     {
    //         OrderId = dto.OrderId,
    //         Amount = dto.Amount,
    //         Currency = dto.Currency,
    //         ProviderKey = dto.ProviderKey,
    //         ReturnUrl = $"{Request.Scheme}://{Request.Host}/api/checkout/callback",
    //         Card = dto.Card is null ? null : new CardInfo
    //         {
    //             Number = dto.Card.Number,
    //             ExpiryMonth = dto.Card.ExpiryMonth,
    //             ExpiryYear = dto.Card.ExpiryYear,
    //             Cvc = dto.Card.Cvc,
    //             CardholderName = dto.Card.CardholderName,
    //         }
    //     };

    //     try
    //     {
    //         var provider = _router.Resolve(dto.ProviderKey);
    //         var result = await provider.ProcessAsync(request);

    //         var newPayment = new Payment
    //         {
    //             OrderId = request.OrderId,
    //             Provider = result.ProviderKey,
    //             TransactionId = result.TransactionId,
    //             CreatedAt = DateTime.UtcNow,
    //         };
    //         _unitOfWork.Repository<Payment>().Add(newPayment);
    //         await _unitOfWork.SaveChangesAsync();

    //         return result.Success
    //             ? Ok(new { result.TransactionId, result.RedirectUrl })
    //             : BadRequest(new { result.ErrorMessage });
    //     }
    //     catch (NotSupportedException ex)
    //     {
    //         return BadRequest(new { error = ex.Message });
    //     }
    // }

    // // GET api/checkout/callback  — VNPay & PayPal redirect về đây
    // [HttpGet("callback")]
    // public async Task<IActionResult> Callback([FromQuery] string provider)
    // {
    //     Console.WriteLine($"--- Callback received from {provider} ---");
    //     var callbackParams = Request.Query
    //         .ToDictionary(kv => kv.Key, kv => kv.Value.ToString());

    //     var paymentProvider = _router.Resolve(provider);
    //     var result = await paymentProvider.HandleCallbackAsync(callbackParams);

    //     var frontendUrl = result.Success
    //         ? $"/payment/success?txn={result.TransactionId}"
    //         : $"/payment/failed?error={Uri.EscapeDataString(result.ErrorMessage ?? "")}";

    //     return Redirect(frontendUrl);
    // }

    [HttpPost]
    public async Task<IActionResult> Pay([FromBody] CreateOrderCommand dto)
    {
        var result = await _mediator.Send(dto);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    //Nhận callback từ VNPay hoặc PayPal sau khi khách hàng hoàn tất thanh toán, redirect về frontend, trang success hoặc failed tùy kết quả
    [HttpGet("paypal/callback")]
    public async Task<IActionResult> Callback([FromQuery] long orderId)
    {
        var callbackParams = Request.Query
            .ToDictionary(kv => kv.Key, kv => kv.Value.ToString());
        var result = await _mediator.Send(new CallbackCommand("paypal", callbackParams, orderId));
        if (!result.IsSuccess)
        {
            // Log lỗi hoặc xử lý theo nhu cầu
            Console.WriteLine($"Payment callback failed: {result.Message}");
            return BadRequest(result.Message);
        }

        BackgroundJob.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
        return Ok(result.Data);
    }

    [HttpGet("vnpay/callback")]
    public async Task<IActionResult> VnpayCallback()
    {
        var callbackParams = Request.Query
            .ToDictionary(kv => kv.Key, kv => kv.Value.ToString());
        var orderIdStr = callbackParams.GetValueOrDefault("vnp_TxnRef");
        if (string.IsNullOrEmpty(orderIdStr) || !long.TryParse(orderIdStr, out var orderId))
        {
            Console.WriteLine("Invalid or missing vnp_TxnRef in VNPay callback");
            return BadRequest("Invalid order reference");
        }

        var result = await _mediator.Send(new CallbackCommand("vnpay", callbackParams, orderId));
        if (!result.IsSuccess)
        {
            // Log lỗi hoặc xử lý theo nhu cầu
            Console.WriteLine($"VNPay callback failed: {result.Message}");
            return Redirect("/payment/failed?error=" + Uri.EscapeDataString(result.Message ?? "Unknown error"));
        }
        return Redirect("/payment/success?txn=" + Uri.EscapeDataString(result.Data ?? "Unknown transaction"));
    }

    // VNPay sẽ gửi IPN (server-to-server) để thông báo kết quả thanh toán, không liên quan đến callback phía trên. Cần endpoint riêng để xử lý IPN này.
    //Xử lí DB, đánh dấu đơn hàng đã thanh toán, gửi email xác nhận, v.v. Quan trọng: phải trả về response đúng định dạng để VNPay biết đã nhận được IPN, nếu không họ sẽ retry nhiều lần.
    //Nếu thành công thì vnpay sẽ không retry nữa, nếu thất bại (ví dụ lỗi signature, order không tồn tại, amount không khớp) thì VNPay sẽ retry IPN sau một khoảng thời gian. Do đó, endpoint này phải đảm bảo idempotent (xử lý trùng lặp) và trả về response chính xác để tránh việc xử lý trùng lặp hoặc bỏ sót IPN.
    [HttpGet("vnpay-ipn")]
    public async Task<IActionResult> VnpayIpn()
    {
        var p = Request.Query.ToDictionary(kv => kv.Key, kv => kv.Value.ToString());
        var vnpayProvider = (VNPayProvider)_router.Resolve("vnpay");
        var result = await vnpayProvider.HandleIpnAsync(p);

        if (!result.Success)
        {
            // Trả lỗi để VNPay biết — họ sẽ retry IPN
            return Ok(new { RspCode = "97", Message = "Invalid signature" });
        }

        var txnRef = p.GetValueOrDefault("vnp_TxnRef");
        var amount = long.Parse(p.GetValueOrDefault("vnp_Amount", "0")) / 100;

        Console.WriteLine($"Received VNPay IPN: TxnRef={txnRef}, Amount={amount}");
        // Kiểm tra order tồn tại và số tiền khớp
        // var order = await _orderService.GetByTxnRefAsync(txnRef!);
        // if (order is null)
        //     return Ok(new { RspCode = "01", Message = "Order not found" });

        // if (order.Amount != amount)
        //     return Ok(new { RspCode = "04", Message = "Invalid amount" });

        // // Kiểm tra chưa xử lý (idempotent)
        // if (order.Status == OrderStatus.Paid)
        //     return Ok(new { RspCode = "02", Message = "Order already confirmed" });

        // // Cập nhật DB
        // await _orderService.MarkAsPaidAsync(txnRef!, result.TransactionId);
        return Ok(new { RspCode = "00", Message = "Confirm success" });
    }
}

public class PaymentRequestDto
{
    public long OrderId { get; init; }
    public decimal Amount { get; init; }
    public string Currency { get; init; } = "VND";
    public string ProviderKey { get; init; } = string.Empty;
    public CardInfoDto? Card { get; init; }
}

public class CardInfoDto
{
    public string Number { get; init; } = string.Empty;
    public string ExpiryMonth { get; init; } = string.Empty;
    public string ExpiryYear { get; init; } = string.Empty;
    public string Cvc { get; init; } = string.Empty;
    public string CardholderName { get; init; } = string.Empty;

}
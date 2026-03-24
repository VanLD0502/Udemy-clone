

using Hangfire;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using PaymentDemo.Core.Services;
using Stripe;

[ApiController]
[Route("api/webhooks")]
public class WebhookController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IConfiguration _configuration;
    private readonly PaymentStrategyRouter _router;
    public WebhookController(IMediator mediator, IConfiguration configuration, PaymentStrategyRouter router)
    {
        _mediator = mediator;
        _configuration = configuration;
        _router = router;

    }

    [HttpPost("stripe")]
    public async Task<IActionResult> HandleStripe()
    {
        Console.WriteLine("Stripe webhook");
        var json = await new StreamReader(HttpContext.Request.Body).ReadToEndAsync();
        try
        {
            var stripeEvent = EventUtility.ConstructEvent(json,
                Request.Headers["Stripe-Signature"], _configuration["Stripe:WebhookSecret"]);

            if (stripeEvent.Type == EventTypes.PaymentIntentSucceeded)
            {
                var paymentIntent = stripeEvent.Data.Object as PaymentIntent;
                if (paymentIntent!.Metadata.TryGetValue("OrderId", out var orderIdStr))
                {
                    if (long.TryParse(orderIdStr, out long orderId))
                    {
                        BackgroundJob.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
                        Console.WriteLine($"---> Đã đẩy Job vào Hangfire cho Order: {orderId}");
                    }
                }
                else
                {
                    Console.WriteLine("---> KHÔNG tìm thấy OrderId trong Metadata!");
                }
            }

            return Ok();
        }
        catch (Exception)
        {
            return BadRequest();
        }
    }

    [HttpGet("vnpay")]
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
        BackgroundJob.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(long.Parse(txnRef!)), CancellationToken.None));
        return Ok(new { RspCode = "00", Message = "Confirm success" });
    }
}
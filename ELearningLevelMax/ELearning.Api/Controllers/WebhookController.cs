using ELearning.Infrastructure.Services;
using ELearning.Application.Common;
using ELearning.Application.Features.Enrollments.Commands;
using ELearning.Application.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Stripe;
using PaymentDemo.Core.Services;
using PaymentDemo.Infrastructure.Providers;

[ApiController]
[Route("api/webhooks")]
public class WebhookController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IConfiguration _configuration;
    private readonly PaymentStrategyRouter _router;
    private readonly IJobService _jobService;

    public WebhookController(IMediator mediator, IConfiguration configuration, PaymentStrategyRouter router, IJobService jobService)
    {
        _mediator = mediator;
        _configuration = configuration;
        _router = router;
        _jobService = jobService;
    }

    [HttpPost("stripe")]
    public async Task<IActionResult> HandleStripe()
    {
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
                        Console.WriteLine($"---> Stripe: Đẩy Job ghi danh cho Order: {orderId}");
                        _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
                    }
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
            return Ok(new { RspCode = "97", Message = "Invalid signature" });
        }

        var txnRef = p.GetValueOrDefault("vnp_TxnRef");
        if (long.TryParse(txnRef, out long orderId))
        {
            Console.WriteLine($"---> VNPay: Đẩy Job ghi danh cho Order: {orderId}");
            _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
            return Ok(new { RspCode = "00", Message = "Confirm success" });
        }

        return Ok(new { RspCode = "01", Message = "Order not found" });
    }

    [HttpPost("paypal")]
    public async Task<IActionResult> HandlePaypal()
    {
        var paypalProvider = (PayPalProvider)_router.Resolve("paypal");
        var webhookId = _configuration["PayPal:WebhookId"];

        var isValid = await paypalProvider.VerifyWebhookSignatureAsync(HttpContext, webhookId);
        if (!isValid)
        {
            Console.WriteLine("---> PayPal Webhook: Chữ ký không hợp lệ!");
            return BadRequest();
        }

        var json = await new StreamReader(HttpContext.Request.Body).ReadToEndAsync();
        var paypalEvent = System.Text.Json.JsonSerializer.Deserialize<System.Text.Json.JsonElement>(json);

        var eventType = paypalEvent.GetProperty("event_type").GetString();
        if (eventType == "PAYMENT.CAPTURE.COMPLETED")
        {
            var resource = paypalEvent.GetProperty("resource");
            // Lấy custom_id mà chúng ta đã truyền lúc tạo order
            if (resource.TryGetProperty("custom_id", out var customIdProp))
            {
                var orderIdStr = customIdProp.GetString();
                if (long.TryParse(orderIdStr, out long orderId))
                {
                    Console.WriteLine($"---> PayPal: Đẩy Job ghi danh cho Order: {orderId}");
                    _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
                }
            }
        }

        return Ok();
    }
}




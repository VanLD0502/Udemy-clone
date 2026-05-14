using Stripe;
using ELearning.Application.Features.Payments.Commands.Callback;
// PaymentDemo.API/Controllers/CheckoutController.cs
using ELearning.Application.Common;

using ELearning.Application.Features.Payments.Commands.CreateOrder;
using ELearning.Application.Features.Payments.Queries.GetCheckoutInfo;
using ELearning.Application.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using ELearning.Application.Features.Enrollments.Commands;

[ApiController]
[Route("api/[controller]")]
public class CheckoutController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly PaymentStrategyRouter _router;
    private readonly IJobService _jobService;
    private readonly IConfiguration _config;
    public CheckoutController(IMediator mediator, PaymentStrategyRouter router, IJobService jobService, IConfiguration config)
    {
        _mediator = mediator;
        _router = router;
        _jobService = jobService;
        _config = config;
    }

    [HttpGet("info")]
    public async Task<IActionResult> GetCheckoutInfo([FromQuery] long courseId = 0, [FromQuery] string? globalCouponCode = null, [FromQuery] string? courseCouponCode = null)
    {
        var result = await _mediator.Send(new GetCheckoutInfoQuery(courseId, globalCouponCode, courseCouponCode));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("providers")]
    public IActionResult GetProviders()
        => Ok(_router.AvailableProviders);

    [HttpGet("payment-methods")]
    public async Task<IActionResult> GetPaymentMethods([FromQuery] decimal amount, [FromQuery] string currency)
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Payments.Queries.GetPaymentMethods.GetPaymentMethodsQuery(amount, currency));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("go-to-checkout")]
    public async Task<IActionResult> GoToCheckout([FromBody] ELearning.Application.Features.Payments.Commands.GoToCheckout.GoToCheckoutCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost]
    public async Task<IActionResult> Pay([FromBody] CreateOrderCommand dto)
    {
        var result = await _mediator.Send(dto);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("paypal/callback")]
    public async Task<IActionResult> Callback([FromQuery] long orderId)
    {
        var callbackParams = Request.Query
            .ToDictionary(kv => kv.Key, kv => kv.Value.ToString());
        var result = await _mediator.Send(new CallbackCommand("paypal", callbackParams, orderId));
        if (!result.IsSuccess)
        {
            Console.WriteLine($"PayPal callback failed: {result.Message}");
            return Redirect($"{_config["FrontendUrl"]}/checkout?status=failed&message={Uri.EscapeDataString(result.Message?.ToString() ?? "Thanh toán thất bại")}");
        }

        // ENROLL NGAY ĐỂ USER VÀO HỌC LUÔN - Webhook sẽ là backup
        Console.WriteLine($"---> PayPal Callback: Đẩy Job ghi danh cho Order: {orderId}");
        _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));

        return Redirect($"{_config["FrontendUrl"]}/payment/success?orderId={orderId}");
    }

    [HttpGet("vnpay/callback")]
    public async Task<IActionResult> VnpayCallback()
    {
        var callbackParams = Request.Query
            .ToDictionary(kv => kv.Key, kv => kv.Value.ToString());
        var orderIdStr = callbackParams.GetValueOrDefault("vnp_TxnRef");
        if (string.IsNullOrEmpty(orderIdStr) || !long.TryParse(orderIdStr, out var orderId))
        {
            return BadRequest("Invalid order reference");
        }

        var result = await _mediator.Send(new CallbackCommand("vnpay", callbackParams, orderId));
        if (!result.IsSuccess)
        {
            return Redirect($"{_config["FrontendUrl"]}/checkout?status=failed&message={Uri.EscapeDataString(result.Message?.ToString() ?? "Thanh toán VNPay thất bại")}");
        }

        // ENROLL NGAY ĐỂ USER VÀO HỌC LUÔN - Webhook (IPN) sẽ là backup
        Console.WriteLine($"---> VNPay Callback: Đẩy Job ghi danh cho Order: {orderId}");
        _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));

        return Redirect($"{_config["FrontendUrl"]}/payment/success?orderId={orderId}");
    }

    [HttpGet("mock/callback")]
    public async Task<IActionResult> MockCallback([FromQuery] long orderId)
    {
        // Giả lập xử lý giống Webhook
        Console.WriteLine($"---> Mock Payment: Đẩy Job ghi danh cho Order: {orderId}");
        _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
        
        return Ok(new { Success = true, Message = "Mock payment processed successfully" });
    }

    [HttpPost("stripe/confirm")]
    public async Task<IActionResult> ConfirmStripePayment([FromBody] StripeConfirmRequest request)
    {
        // 1. Lấy thông tin Secret Key
        StripeConfiguration.ApiKey = _config["Stripe:SecretKey"];
        var service = new Stripe.PaymentIntentService();
        
        try 
        {
            // 2. Hỏi trực tiếp Stripe xem PaymentIntent này đã thành công chưa
            var intent = await service.GetAsync(request.PaymentIntentId);
            
            if (intent.Status == "succeeded")
            {
                // 3. Lấy OrderId từ Metadata mà mình đã lưu lúc tạo
                if (intent.Metadata.TryGetValue("OrderId", out var orderIdStr) && long.TryParse(orderIdStr, out var orderId))
                {
                    Console.WriteLine($"---> Stripe Verified: Đẩy Job ghi danh cho Order: {orderId}");
                    _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
                    return Ok(new { Success = true });
                }
            }
            
            return BadRequest("Payment not verified or OrderId missing");
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
}

public class StripeConfirmRequest
{
    public string PaymentIntentId { get; set; } = string.Empty;
}






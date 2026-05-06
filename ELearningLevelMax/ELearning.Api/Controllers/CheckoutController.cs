using ELearning.Application.Features.Payments.Commands.Callback;
// PaymentDemo.API/Controllers/CheckoutController.cs
using ELearning.Application.Common;

using ELearning.Application.Features.Payments.Commands.CreateOrder;
using ELearning.Application.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using PaymentDemo.Core.Services;

[ApiController]
[Route("api/[controller]")]
public class CheckoutController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly PaymentStrategyRouter _router;
    private readonly IJobService _jobService;
    public CheckoutController(IMediator mediator, PaymentStrategyRouter router, IJobService jobService)
    {
        _mediator = mediator;
        _router = router;
        _jobService = jobService;
    }

    [HttpGet("providers")]
    public IActionResult GetProviders()
        => Ok(_router.AvailableProviders);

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
            return BadRequest(result.Message);
        }

        // KHÔNG ENROLL Ở ĐÂY - Chờ Webhook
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
            return BadRequest("Invalid order reference");
        }

        var result = await _mediator.Send(new CallbackCommand("vnpay", callbackParams, orderId));
        if (!result.IsSuccess)
        {
            return Redirect("/payment/failed?error=" + Uri.EscapeDataString(result.Message?.ToString() ?? "Unknown error"));
        }

        // KHÔNG ENROLL Ở ĐÂY - Chờ Webhook
        return Redirect("/payment/success?txn=" + Uri.EscapeDataString(result.Data?.ToString() ?? "Unknown transaction"));
    }
}






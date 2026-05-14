using ELearning.Application.Features.Payments.Commands.Webhooks;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[ApiController]
[Route("api/webhooks")]
public class WebhookController : ControllerBase
{
    private readonly IMediator _mediator;

    public WebhookController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("stripe")]
    public async Task<IActionResult> HandleStripe()
    {
        var json = await new StreamReader(HttpContext.Request.Body).ReadToEndAsync();
        var signature = Request.Headers["Stripe-Signature"];

        var result = await _mediator.Send(new ProcessStripeWebhookCommand(json, signature!));
        
        return result.IsSuccess ? Ok() : BadRequest(result.Message);
    }

    [HttpGet("vnpay")]
    public async Task<IActionResult> VnpayIpn()
    {
        var queryParams = Request.Query.ToDictionary(kv => kv.Key, kv => kv.Value.ToString());
        
        var result = await _mediator.Send(new ProcessVNPayIpnCommand(queryParams));
        
        return Ok(result.Data);
    }

    [HttpPost("paypal")]
    public async Task<IActionResult> HandlePaypal()
    {
        var body = await new StreamReader(HttpContext.Request.Body).ReadToEndAsync();
        var headers = Request.Headers;

        var command = new ProcessPayPalWebhookCommand(
            body,
            headers["PAYPAL-AUTH-ALGO"],
            headers["PAYPAL-CERT-URL"],
            headers["PAYPAL-TRANSMISSION-ID"],
            headers["PAYPAL-TRANSMISSION-SIG"],
            headers["PAYPAL-TRANSMISSION-TIME"]
        );

        var result = await _mediator.Send(command);

        return result.IsSuccess ? Ok() : BadRequest(result.Message);
    }
}

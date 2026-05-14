using ELearning.Application.Common;
using ELearning.Application.Features.Enrollments.Commands;
using ELearning.Application.Interfaces;
using MediatR;
using Microsoft.Extensions.Configuration;
using System.Text.Json;

namespace ELearning.Application.Features.Payments.Commands.Webhooks;

public record ProcessPayPalWebhookCommand(
    string Body,
    string? AuthAlgo,
    string? CertUrl,
    string? TransmissionId,
    string? TransmissionSig,
    string? TransmissionTime) : IRequest<Result<string>>;

public class ProcessPayPalWebhookHandler : IRequestHandler<ProcessPayPalWebhookCommand, Result<string>>
{
    private readonly PaymentStrategyRouter _router;
    private readonly IConfiguration _configuration;
    private readonly IJobService _jobService;

    public ProcessPayPalWebhookHandler(PaymentStrategyRouter router, IConfiguration configuration, IJobService jobService)
    {
        _router = router;
        _configuration = configuration;
        _jobService = jobService;
    }

    public async Task<Result<string>> Handle(ProcessPayPalWebhookCommand request, CancellationToken cancellationToken)
    {
        var paypalProvider = _router.Resolve("paypal");
        var webhookId = _configuration["PayPal:WebhookId"];

        // PayPal verification requires calling their API
        // We will call the internal method but with extracted headers
        var isValid = await paypalProvider.VerifyWebhookSignatureAsync(
            request.Body,
            request.AuthAlgo,
            request.CertUrl,
            request.TransmissionId,
            request.TransmissionSig,
            request.TransmissionTime,
            webhookId,
            cancellationToken);

        if (!isValid)
        {
            Console.WriteLine("---> PayPal Webhook: Chữ ký không hợp lệ!");
            return Result<string>.Failure("Invalid signature", StatusCode.BadRequest);
        }

        var paypalEvent = JsonSerializer.Deserialize<JsonElement>(request.Body);
        var eventType = paypalEvent.GetProperty("event_type").GetString();

        if (eventType == "PAYMENT.CAPTURE.COMPLETED")
        {
            var resource = paypalEvent.GetProperty("resource");
            if (resource.TryGetProperty("custom_id", out var customIdProp))
            {
                var orderIdStr = customIdProp.GetString();
                if (long.TryParse(orderIdStr, out long orderId))
                {
                    Console.WriteLine($"---> PayPal Webhook: Đẩy Job ghi danh cho Order: {orderId}");
                    _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
                    return Result<string>.Success($"Enqueued enrollment for order {orderId}");
                }
            }
        }

        return Result<string>.Success("Event processed but no action taken");
    }
}

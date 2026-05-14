using ELearning.Application.Common;
using ELearning.Application.Features.Enrollments.Commands;
using ELearning.Application.Interfaces;
using MediatR;
using Microsoft.Extensions.Configuration;
using Stripe;

namespace ELearning.Application.Features.Payments.Commands.Webhooks;

public record ProcessStripeWebhookCommand(string Json, string Signature) : IRequest<Result<string>>;

public class ProcessStripeWebhookHandler : IRequestHandler<ProcessStripeWebhookCommand, Result<string>>
{
    private readonly IConfiguration _configuration;
    private readonly IJobService _jobService;

    public ProcessStripeWebhookHandler(IConfiguration configuration, IJobService jobService)
    {
        _configuration = configuration;
        _jobService = jobService;
    }

    public async Task<Result<string>> Handle(ProcessStripeWebhookCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var webhookSecret = _configuration["Stripe:WebhookSecret"];
            var stripeEvent = EventUtility.ConstructEvent(request.Json, request.Signature, webhookSecret);

            if (stripeEvent.Type == EventTypes.PaymentIntentSucceeded)
            {
                var paymentIntent = stripeEvent.Data.Object as PaymentIntent;
                if (paymentIntent != null)
                {
                    // Lấy OrderId từ Metadata mà mình đã set ở StripeProvider
                    if (paymentIntent.Metadata.TryGetValue("OrderId", out var orderIdStr) && long.TryParse(orderIdStr, out var orderId))
                    {
                        Console.WriteLine($"[Webhook] Stripe Success: Enrolling Order {orderId}");
                        _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
                        return Result<string>.Success($"Enqueued enrollment for order {orderId}");
                    }
                }
            }

            return Result<string>.Success("Event processed but no enrollment triggered");
        }
        catch (StripeException e)
        {
            Console.WriteLine($"[Webhook] Stripe Error: {e.Message}");
            return Result<string>.Failure(e.Message, StatusCode.BadRequest);
        }
        catch (Exception ex)
        {
            return Result<string>.Failure(ex.Message, StatusCode.InternalServerError);
        }
    }
}

using ELearning.Application.Common;
using ELearning.Application.Features.Enrollments.Commands;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Payments.Commands.Webhooks;

public record ProcessVNPayIpnCommand(IReadOnlyDictionary<string, string> QueryParams) : IRequest<Result<object>>;

public class ProcessVNPayIpnHandler : IRequestHandler<ProcessVNPayIpnCommand, Result<object>>
{
    private readonly PaymentStrategyRouter _router;
    private readonly IJobService _jobService;

    public ProcessVNPayIpnHandler(PaymentStrategyRouter router, IJobService jobService)
    {
        _router = router;
        _jobService = jobService;
    }

    public async Task<Result<object>> Handle(ProcessVNPayIpnCommand request, CancellationToken cancellationToken)
    {
        var vnpayProvider = _router.Resolve("vnpay");
        var result = await vnpayProvider.HandleIpnAsync(request.QueryParams, cancellationToken);

        if (!result.Success)
        {
            return Result<object>.Success(new { RspCode = "97", Message = "Invalid signature" });
        }

        var txnRef = request.QueryParams.GetValueOrDefault("vnp_TxnRef");
        if (long.TryParse(txnRef, out long orderId))
        {
            Console.WriteLine($"---> VNPay IPN: Đẩy Job ghi danh cho Order: {orderId}");
            _jobService.Enqueue<IMediator>(x => x.Send(new EnrollCourseCommand(orderId), CancellationToken.None));
            return Result<object>.Success(new { RspCode = "00", Message = "Confirm success" });
        }

        return Result<object>.Success(new { RspCode = "01", Message = "Order not found" });
    }
}

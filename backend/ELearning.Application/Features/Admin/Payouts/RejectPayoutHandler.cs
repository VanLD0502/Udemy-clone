using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Admin.Payouts;

public record RejectPayoutCommand(long Id, string? Reason) : IRequest<Result<bool>>;

public class RejectPayoutHandler : IRequestHandler<RejectPayoutCommand, Result<bool>>
{
    private readonly IInstructorRevenueService _revenueService;

    public RejectPayoutHandler(IInstructorRevenueService revenueService)
    {
        _revenueService = revenueService;
    }

    public async Task<Result<bool>> Handle(RejectPayoutCommand request, CancellationToken cancellationToken)
    {
        await _revenueService.FinalizePayoutAsync(request.Id, false, request.Reason);
        return Result<bool>.Success(true);
    }
}

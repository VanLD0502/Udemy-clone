using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Admin.Payouts;

public record ApprovePayoutCommand(long Id, string? Note) : IRequest<Result<bool>>;

public class ApprovePayoutHandler : IRequestHandler<ApprovePayoutCommand, Result<bool>>
{
    private readonly IInstructorRevenueService _revenueService;

    public ApprovePayoutHandler(IInstructorRevenueService revenueService)
    {
        _revenueService = revenueService;
    }

    public async Task<Result<bool>> Handle(ApprovePayoutCommand request, CancellationToken cancellationToken)
    {
        await _revenueService.FinalizePayoutAsync(request.Id, true, request.Note);
        return Result<bool>.Success(true);
    }
}

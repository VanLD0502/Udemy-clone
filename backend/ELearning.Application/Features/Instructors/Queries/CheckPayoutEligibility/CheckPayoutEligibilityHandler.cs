using ELearning.Application.Features.Instructors.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Instructors.Queries.CheckPayoutEligibility;

public class PayoutEligibilityDto
{
    public bool IsEligible { get; set; }
    public string Reason { get; set; } = string.Empty;
    public decimal AvailableBalance { get; set; }
    public decimal MinPayoutAmount { get; set; }
}

public record CheckPayoutEligibilityQuery : IRequest<Result<PayoutEligibilityDto>>;

public class CheckPayoutEligibilityHandler : IRequestHandler<CheckPayoutEligibilityQuery, Result<PayoutEligibilityDto>>
{
    private readonly IIdentityService _identityService;
    private readonly IInstructorRevenueService _revenueService;

    public CheckPayoutEligibilityHandler(IIdentityService identityService, IInstructorRevenueService revenueService)
    {
        _identityService = identityService;
        _revenueService = revenueService;
    }

    public async Task<Result<PayoutEligibilityDto>> Handle(CheckPayoutEligibilityQuery request, CancellationToken cancellationToken)
    {
        var instructorId = _identityService.GetUserId();

        var eligibility = await _revenueService.CheckPayoutEligibilityAsync(instructorId);
        var balances = await _revenueService.GetBalancesAsync(instructorId);

        var dto = new PayoutEligibilityDto
        {
            IsEligible = eligibility.IsEligible,
            Reason = eligibility.Reason,
            AvailableBalance = balances.AvailableBalance,
            MinPayoutAmount = 100.00m // Define your min payout threshold here or get from config
        };

        return Result<PayoutEligibilityDto>.Success(dto);
    }
}



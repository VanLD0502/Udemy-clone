using ELearning.Application.Interfaces;
using Hangfire;

namespace ELearning.Infrastructure.Services.BackgroundJobs;

public class RevenueBackgroundJobs
{
    private readonly IInstructorRevenueService _revenueService;

    public RevenueBackgroundJobs(IInstructorRevenueService revenueService)
    {
        _revenueService = revenueService;
    }

    [AutomaticRetry(Attempts = 3)]
    public async Task ReleasePendingBalancesAsync()
    {
        await _revenueService.ReleasePendingBalancesAsync();
    }
}

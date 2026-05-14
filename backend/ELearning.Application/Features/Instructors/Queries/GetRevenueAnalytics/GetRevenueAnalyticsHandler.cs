using ELearning.Application.Common;
using ELearning.Application.Features.Instructors.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Instructors.Queries.GetRevenueAnalytics;

public record GetRevenueAnalyticsQuery(int Days = 30) : IRequest<Result<RevenueAnalyticsDto>>;

public class GetRevenueAnalyticsHandler : IRequestHandler<GetRevenueAnalyticsQuery, Result<RevenueAnalyticsDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetRevenueAnalyticsHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<RevenueAnalyticsDto>> Handle(GetRevenueAnalyticsQuery request, CancellationToken cancellationToken)
    {
        var instructorId = _identityService.GetUserId();
        var startDate = DateTime.UtcNow.Date.AddDays(-request.Days + 1);

        var transactions = await _unitOfWork.Repository<WalletTransaction>()
            .GetAllAsync(t => t.Wallet.InstructorId == instructorId
                           && t.Type == TransactionType.Sale
                           && t.CreatedAt >= startDate);

        var groupedData = transactions
            .GroupBy(t => t.CreatedAt.Value.Date)
            .Select(g => new RevenuePointDto
            {
                Date = g.Key.ToString("yyyy-MM-dd"),
                Amount = g.Sum(t => t.Amount),
                SalesCount = g.Count()
            })
            .OrderBy(p => p.Date)
            .ToList();

        // Fill in missing dates with zero values
        var resultPoints = new List<RevenuePointDto>();
        for (int i = 0; i < request.Days; i++)
        {
            var date = startDate.AddDays(i).ToString("yyyy-MM-dd");
            var point = groupedData.FirstOrDefault(p => p.Date == date) 
                        ?? new RevenuePointDto { Date = date, Amount = 0, SalesCount = 0 };
            resultPoints.Add(point);
        }

        var dto = new RevenueAnalyticsDto
        {
            RevenuePoints = resultPoints,
            TotalRevenue = transactions.Sum(t => t.Amount),
            TotalSales = transactions.Count()
        };

        return Result<RevenueAnalyticsDto>.Success(dto);
    }
}

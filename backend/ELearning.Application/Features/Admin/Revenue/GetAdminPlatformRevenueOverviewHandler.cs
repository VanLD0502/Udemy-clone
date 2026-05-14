using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Admin.Revenue;

public record GetAdminPlatformRevenueOverviewQuery(int Days = 30) : IRequest<Result<PlatformRevenueOverviewDto>>;

public class PlatformRevenueOverviewDto
{
    public decimal TotalRevenue { get; set; }
    public decimal TotalInstructorEarnings { get; set; }
    public decimal TotalPlatformNet { get; set; }
    public decimal TotalPayouts { get; set; }
    public List<DailyRevenueDto> Trends { get; set; } = new();
}

public class DailyRevenueDto
{
    public DateTime Date { get; set; }
    public decimal GrossRevenue { get; set; }
    public decimal NetProfit { get; set; }
}

public class GetAdminPlatformRevenueOverviewHandler : IRequestHandler<GetAdminPlatformRevenueOverviewQuery, Result<PlatformRevenueOverviewDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetAdminPlatformRevenueOverviewHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<PlatformRevenueOverviewDto>> Handle(GetAdminPlatformRevenueOverviewQuery request, CancellationToken cancellationToken)
    {
        var startDate = DateTime.UtcNow.AddDays(-request.Days).Date;

        // 1. Get all orders
        var orders = await _unitOfWork.Repository<Order>()
            .GetAllAsync(o => o.Status == OrderStatus.Paid);

        // 2. Get all order items for fee calculation
        var orderItems = await _unitOfWork.Repository<OrderItem>()
            .GetAllAsync(oi => oi.Order.Status == OrderStatus.Paid, includes: [oi => oi.Order]);

        // 3. Get all payout requests
        var payouts = await _unitOfWork.Repository<PayoutRequest>()
            .GetAllAsync(p => p.Status == PayoutStatus.Completed);

        var overview = new PlatformRevenueOverviewDto
        {
            TotalRevenue = orders.Sum(o => o.FinalPrice),
            TotalInstructorEarnings = orderItems.Sum(oi => oi.InstructorEarning),
            TotalPlatformNet = orderItems.Sum(oi => oi.PlatformFee),
            TotalPayouts = payouts.Sum(p => p.Amount)
        };

        // 4. Calculate trends
        var trends = new List<DailyRevenueDto>();
        for (int i = 0; i <= request.Days; i++)
        {
            var date = startDate.AddDays(i);
            var dayOrders = orders.Where(o => (o.CreatedAt ?? DateTime.MinValue).Date == date).ToList();
            var dayItems = orderItems.Where(oi => (oi.Order.CreatedAt ?? DateTime.MinValue).Date == date).ToList();

            trends.Add(new DailyRevenueDto
            {
                Date = date,
                GrossRevenue = dayOrders.Sum(o => o.FinalPrice),
                NetProfit = dayItems.Sum(oi => oi.PlatformFee)
            });
        }
        overview.Trends = trends;

        return Result<PlatformRevenueOverviewDto>.Success(overview);
    }
}

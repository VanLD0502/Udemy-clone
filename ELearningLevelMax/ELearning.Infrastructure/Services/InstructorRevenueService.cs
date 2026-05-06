using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Infrastructure.Services;

public class InstructorRevenueService : IInstructorRevenueService
{
    private readonly AppDbContext _dbContext;
    private const decimal InstructorShare = 0.7m; // 70% share for instructor
    private const int ClearanceDays = 14;

    public InstructorRevenueService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<(decimal TotalEarnings, decimal Withdrawn, decimal AvailableBalance)> CalculateBalancesAsync(long instructorId)
    {
        var clearanceDate = DateTime.UtcNow.AddDays(-ClearanceDays);

        var totalClearedRevenue = await _dbContext.OrderItems
            .Include(oi => oi.Order)
            .Include(oi => oi.Course)
            .Where(oi => oi.Course.InstructorId == instructorId
                      && oi.Order.Status == OrderStatus.Paid
                      && oi.Order.CreatedAt <= clearanceDate)
            .SumAsync(oi => oi.FinalPrice);

        var totalEarnings = totalClearedRevenue * InstructorShare;

        var withdrawn = await _dbContext.PayoutRequests
            .Where(pr => pr.InstructorId == instructorId
                      && (pr.Status == PayoutStatus.Completed || pr.Status == PayoutStatus.Pending))
            .SumAsync(pr => pr.Amount);

        var availableBalance = totalEarnings - withdrawn;
        if (availableBalance < 0) availableBalance = 0; // Safe guard

        return (totalEarnings, withdrawn, availableBalance);
    }

    public async Task<decimal> CalculateMonthlyEarningsAsync(long instructorId, int year, int month)
    {
        var startDate = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);
        var endDate = startDate.AddMonths(1);

        var monthlyRevenue = await _dbContext.OrderItems
            .Include(oi => oi.Order)
            .Include(oi => oi.Course)
            .Where(oi => oi.Course.InstructorId == instructorId
                      && oi.Order.Status == OrderStatus.Paid
                      && oi.Order.CreatedAt >= startDate
                      && oi.Order.CreatedAt < endDate)
            .SumAsync(oi => oi.FinalPrice);

        return monthlyRevenue * InstructorShare;
    }

    public async Task<(bool IsEligible, string Reason)> CheckPayoutEligibilityAsync(long instructorId, decimal minimumAmount = 50m)
    {
        var hasPending = await _dbContext.PayoutRequests
            .AnyAsync(pr => pr.InstructorId == instructorId && pr.Status == PayoutStatus.Pending);
        
        if (hasPending)
            return (false, "You already have a pending payout request.");

        var lastPayout = await _dbContext.PayoutRequests
            .Where(pr => pr.InstructorId == instructorId && pr.Status == PayoutStatus.Completed)
            .OrderByDescending(pr => pr.ProcessedAt ?? pr.CreatedAt)
            .FirstOrDefaultAsync();

        if (lastPayout != null)
        {
            var payoutDate = lastPayout.ProcessedAt ?? lastPayout.CreatedAt ?? DateTime.UtcNow;
            var daysSinceLastPayout = (DateTime.UtcNow - payoutDate).TotalDays;
            if (daysSinceLastPayout < 14)
            {
                var daysLeft = Math.Ceiling(14 - daysSinceLastPayout);
                return (false, $"You can only request a payout once every 14 days. Please wait {daysLeft} more days.");
            }
        }

        var balances = await CalculateBalancesAsync(instructorId);
        if (balances.AvailableBalance < minimumAmount)
        {
            return (false, $"Your available balance (${balances.AvailableBalance:F2}) is below the minimum required amount (${minimumAmount:F2}).");
        }

        return (true, "Eligible");
    }
}


namespace ELearning.Application.Interfaces;

public interface IInstructorRevenueService
{
    /// <summary>
    /// Calculates the total lifetime cleared earnings, total withdrawn amounts, and current available balance.
    /// Cleared earnings = Revenue from orders placed more than 14 days ago.
    /// </summary>
    Task<(decimal TotalEarnings, decimal Withdrawn, decimal AvailableBalance)> CalculateBalancesAsync(long instructorId);

    /// <summary>
    /// Calculates total earnings in the current month.
    /// </summary>
    Task<decimal> CalculateMonthlyEarningsAsync(long instructorId, int year, int month);

    /// <summary>
    /// Checks if the instructor is eligible for a new payout.
    /// Requirements: Last payout > 14 days ago, Available Balance >= minimumAmount.
    /// </summary>
    Task<(bool IsEligible, string Reason)> CheckPayoutEligibilityAsync(long instructorId, decimal minimumAmount = 50m);
}


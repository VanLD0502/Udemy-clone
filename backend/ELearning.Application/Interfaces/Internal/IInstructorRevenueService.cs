namespace ELearning.Application.Interfaces;

public interface IInstructorRevenueService
{
    /// <summary>
    /// Processes the revenue split for a paid order.
    /// Splits the amount between platform (30%) and instructors (70%),
    /// creates wallet transactions and updates pending balances.
    /// </summary>
    Task ProcessRevenueSplitAsync(long orderId);

    /// <summary>
    /// Gets the current wallet balances for an instructor.
    /// </summary>
    Task<(decimal TotalEarnings, decimal Withdrawn, decimal AvailableBalance, decimal PendingBalance)> GetBalancesAsync(long instructorId);

    /// <summary>
    /// Calculates total earnings in the current month based on transactions.
    /// </summary>
    Task<decimal> CalculateMonthlyEarningsAsync(long instructorId, int year, int month);

    /// <summary>
    /// Checks if the instructor is eligible for a new payout.
    /// </summary>
    Task<(bool IsEligible, string Reason)> CheckPayoutEligibilityAsync(long instructorId, decimal minimumAmount = 50m);
    
    /// <summary>
    /// Releases pending balances that have passed the hold period (7 days).
    /// </summary>
    Task ReleasePendingBalancesAsync();

    // Payout management
    Task CreatePayoutTransactionAsync(long payoutRequestId);
    Task FinalizePayoutAsync(long payoutRequestId, bool approved, string? note = null);
}

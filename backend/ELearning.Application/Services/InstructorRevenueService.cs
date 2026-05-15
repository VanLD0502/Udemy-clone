using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using ELearning.Application.IRepositories;

namespace ELearning.Application.Services;

public class InstructorRevenueService : IInstructorRevenueService
{
    private readonly IUnitOfWork _unitOfWork;
    private const decimal InstructorShare = 0.7m; // 70% share for instructor
    private const int HoldDays = 7; // Release pending after 7 days

    public InstructorRevenueService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task ProcessRevenueSplitAsync(long orderId)
    {
        await _unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            var order = await _unitOfWork.Repository<Order>()
                .GetByIdAsync(orderId, includes: [o => o.OrderItems]);

            if (order == null || (order.Status != OrderStatus.Paid && order.Status != OrderStatus.Processing && order.Status != OrderStatus.Completed))
                return;

            foreach (var item in order.OrderItems)
            {
                var course = await _unitOfWork.Repository<Course>().GetByIdAsync(item.CourseId);
                if (course == null) continue;

                var instructorId = course.InstructorId;
                
                // Quy đổi về USD dựa trên tỷ giá lúc thanh toán
                var exchangeRate = order.ExchangeRateAtPayment > 0 ? order.ExchangeRateAtPayment : 1.0m;
                var totalAmountInUsd = item.FinalPrice / exchangeRate;
                
                var instructorEarning = totalAmountInUsd * InstructorShare;
                var platformFee = totalAmountInUsd - instructorEarning;

                // Update OrderItem with calculated fees (Stored in USD)
                item.InstructorEarning = instructorEarning;
                item.PlatformFee = platformFee;
                _unitOfWork.Repository<OrderItem>().Update(item);

                // Update Instructor Wallet (Balances are strictly in USD)
                var wallet = await GetOrCreateWalletAsync(instructorId);
                wallet.PendingBalance += instructorEarning;
                wallet.TotalEarned += instructorEarning;
                _unitOfWork.Repository<InstructorWallet>().Update(wallet);

                // Create Transaction record
                var transaction = new WalletTransaction
                {
                    WalletId = wallet.Id,
                    Amount = instructorEarning,
                    Type = TransactionType.Sale,
                    Status = TransactionStatus.Pending,
                    ReferenceId = order.Id,
                    ReferenceType = "Order",
                    Note = $"Earnings from course: {course.Title} ({item.FinalPrice:N0} {order.PaymentCurrencyCode})"
                };
                _unitOfWork.Repository<WalletTransaction>().Add(transaction);
            }

            await _unitOfWork.SaveChangesAsync();
        });
    }

    public async Task<(decimal TotalEarnings, decimal Withdrawn, decimal AvailableBalance, decimal PendingBalance)> GetBalancesAsync(long instructorId)
    {
        var wallet = await GetOrCreateWalletAsync(instructorId);
        return (wallet.TotalEarned, wallet.TotalWithdrawn, wallet.Balance, wallet.PendingBalance);
    }

    public async Task<decimal> CalculateMonthlyEarningsAsync(long instructorId, int year, int month)
    {
        var startDate = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);
        var endDate = startDate.AddMonths(1);

        var transactions = await _unitOfWork.Repository<WalletTransaction>()
            .GetAllAsync(t => t.Wallet.InstructorId == instructorId
                           && t.Type == TransactionType.Sale
                           && t.CreatedAt >= startDate
                           && t.CreatedAt < endDate);

        return transactions.Sum(t => t.Amount);
    }

    public async Task<(bool IsEligible, string Reason)> CheckPayoutEligibilityAsync(long instructorId, decimal minimumAmount = 50m)
    {
        var wallet = await GetOrCreateWalletAsync(instructorId);

        var hasPending = await _unitOfWork.Repository<PayoutRequest>()
            .AnyAsync(pr => pr.InstructorId == instructorId && pr.Status == PayoutStatus.Pending);
        
        if (hasPending)
            return (false, "You already have a pending payout request.");

        // Check last payout date (policy: once every 14 days)
        var lastPayout = (await _unitOfWork.Repository<PayoutRequest>()
            .GetAllAsync(pr => pr.InstructorId == instructorId && pr.Status == PayoutStatus.Completed))
            .OrderByDescending(pr => pr.ProcessedAt ?? pr.CreatedAt)
            .FirstOrDefault();

        if (lastPayout != null)
        {
            var payoutDate = lastPayout.ProcessedAt ?? lastPayout.CreatedAt ?? DateTime.UtcNow;
            var daysSinceLastPayout = (DateTime.UtcNow - payoutDate).TotalDays;
            if (daysSinceLastPayout < 14)
            {
                return (false, $"You can only request a payout once every 14 days. Next available in {Math.Ceiling(14 - daysSinceLastPayout)} days.");
            }
        }

        if (wallet.Balance < minimumAmount)
        {
            return (false, $"Your balance (${wallet.Balance:F2}) is below the minimum required amount (${minimumAmount:F2}).");
        }

        return (true, "Eligible");
    }

    public async Task ReleasePendingBalancesAsync()
    {
        var releaseThreshold = DateTime.UtcNow.AddDays(-HoldDays);

        var pendingTransactions = await _unitOfWork.Repository<WalletTransaction>()
            .GetAllAsync(t => t.Status == TransactionStatus.Pending 
                           && t.Type == TransactionType.Sale
                           && t.CreatedAt <= releaseThreshold,
                           includes: [t => t.Wallet]);

        if (!pendingTransactions.Any()) return;

        await _unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            foreach (var transaction in pendingTransactions)
            {
                var wallet = transaction.Wallet;
                
                // Move from pending to available
                wallet.PendingBalance -= transaction.Amount;
                wallet.Balance += transaction.Amount;
                
                transaction.Status = TransactionStatus.Completed;
                transaction.Note += $" (Released on {DateTime.UtcNow:yyyy-MM-dd})";

                _unitOfWork.Repository<InstructorWallet>().Update(wallet);
                _unitOfWork.Repository<WalletTransaction>().Update(transaction);
            }

            await _unitOfWork.SaveChangesAsync();
        });
    }

    public async Task CreatePayoutTransactionAsync(long payoutRequestId)
    {
        var payoutRequest = await _unitOfWork.Repository<PayoutRequest>()
            .GetByIdAsync(payoutRequestId);

        if (payoutRequest == null) return;

        await _unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            var wallet = await GetOrCreateWalletAsync(payoutRequest.InstructorId);
            
            // Deduct from balance immediately to reserve the funds
            wallet.Balance -= payoutRequest.Amount;
            _unitOfWork.Repository<InstructorWallet>().Update(wallet);

            var transaction = new WalletTransaction
            {
                WalletId = wallet.Id,
                Amount = -payoutRequest.Amount, // Negative for payout
                Type = TransactionType.Payout,
                Status = TransactionStatus.Pending,
                ReferenceId = payoutRequest.Id,
                ReferenceType = "Payout",
                Note = $"Payout request of ${payoutRequest.Amount:F2}"
            };
            _unitOfWork.Repository<WalletTransaction>().Add(transaction);

            await _unitOfWork.SaveChangesAsync();
        });
    }

    public async Task FinalizePayoutAsync(long payoutRequestId, bool approved, string? note = null)
    {
        var payoutRequest = await _unitOfWork.Repository<PayoutRequest>()
            .GetByIdAsync(payoutRequestId);

        if (payoutRequest == null || payoutRequest.Status != PayoutStatus.Pending) return;

        var transaction = await _unitOfWork.Repository<WalletTransaction>()
            .FirstOrDefaultAsync(t => t.ReferenceId == payoutRequestId && t.ReferenceType == "Payout");

        await _unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            var wallet = await GetOrCreateWalletAsync(payoutRequest.InstructorId);

            if (approved)
            {
                payoutRequest.Status = PayoutStatus.Completed;
                payoutRequest.ProcessedAt = DateTime.UtcNow;
                payoutRequest.AdminNote = note;

                wallet.TotalWithdrawn += payoutRequest.Amount;
                
                if (transaction != null)
                {
                    transaction.Status = TransactionStatus.Completed;
                    transaction.Note += $" (Approved on {DateTime.UtcNow:yyyy-MM-dd})";
                }
            }
            else
            {
                payoutRequest.Status = PayoutStatus.Rejected;
                payoutRequest.ProcessedAt = DateTime.UtcNow;
                payoutRequest.AdminNote = note;

                // Refund the balance
                wallet.Balance += payoutRequest.Amount;

                if (transaction != null)
                {
                    transaction.Status = TransactionStatus.Failed;
                    transaction.Note += $" (Rejected: {note})";
                }
            }

            _unitOfWork.Repository<PayoutRequest>().Update(payoutRequest);
            _unitOfWork.Repository<InstructorWallet>().Update(wallet);
            if (transaction != null) _unitOfWork.Repository<WalletTransaction>().Update(transaction);

            await _unitOfWork.SaveChangesAsync();
        });
    }

    private async Task<InstructorWallet> GetOrCreateWalletAsync(long instructorId)
    {
        var wallet = await _unitOfWork.Repository<InstructorWallet>()
            .FirstOrDefaultAsync(w => w.InstructorId == instructorId);

        if (wallet == null)
        {
            wallet = new InstructorWallet
            {
                InstructorId = instructorId,
                Balance = 0,
                PendingBalance = 0,
                TotalEarned = 0,
                TotalWithdrawn = 0
            };
            _unitOfWork.Repository<InstructorWallet>().Add(wallet);
            await _unitOfWork.SaveChangesAsync();
        }

        return wallet;
    }
}

using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Instructors.Commands.RequestPayout;

public record RequestPayoutCommand(decimal Amount, long PaymentMethodId) : IRequest<Result<bool>>;

public class RequestPayoutHandler : IRequestHandler<RequestPayoutCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IInstructorRevenueService _revenueService;

    public RequestPayoutHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IInstructorRevenueService revenueService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _revenueService = revenueService;
    }

    public async Task<Result<bool>> Handle(RequestPayoutCommand request, CancellationToken cancellationToken)
    {
        var instructorId = _identityService.GetUserId();

        // 1. Verify Payment Method belongs to Instructor
        var paymentMethod = await _unitOfWork.Repository<InstructorPaymentMethod>()
            .FirstOrDefaultAsync(pm => pm.Id == request.PaymentMethodId && pm.InstructorId == instructorId);

        if (paymentMethod == null)
            return Result<bool>.Failure("Invalid payment method selected.");

        if (!paymentMethod.IsVerified)
            return Result<bool>.Failure("Selected payment method has not been verified by Admin yet.");

        // 2. Check 14-day rule and pending requests
        var eligibility = await _revenueService.CheckPayoutEligibilityAsync(instructorId);
        if (!eligibility.IsEligible)
            return Result<bool>.Failure(eligibility.Reason);

        // 3. Verify amount requested
        var balances = await _revenueService.GetBalancesAsync(instructorId);
        if (request.Amount <= 0)
            return Result<bool>.Failure("Payout amount must be greater than zero.");

        if (request.Amount > balances.AvailableBalance)
            return Result<bool>.Failure($"You cannot request more than your available balance (${balances.AvailableBalance:F2}).");

        // 4. Create Payout Request
        var payoutRequest = new PayoutRequest
        {
            InstructorId = instructorId,
            InstructorPaymentMethodId = request.PaymentMethodId,
            Amount = request.Amount,
            Status = Domain.Enums.PayoutStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        _unitOfWork.Repository<PayoutRequest>().Add(payoutRequest);
        await _unitOfWork.SaveChangesAsync(cancellationToken); // Save to get ID

        // Create transaction to deduct balance
        await _revenueService.CreatePayoutTransactionAsync(payoutRequest.Id);

        // Notification cho Admin
        var notification = new Notification
        {
            UserId = 1, // Assuming Admin is User 1 (or create a specific Admin role notification system)
            Type = Domain.Enums.NotificationType.System,
            Title = "New Payout Request",
            Message = $"Instructor ID {instructorId} requested a payout of ${request.Amount:F2}",
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };
        _unitOfWork.Repository<Notification>().Add(notification);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<bool>.Success(true);
    }
}


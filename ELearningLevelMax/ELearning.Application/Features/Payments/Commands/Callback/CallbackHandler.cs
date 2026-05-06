

using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
using PaymentDemo.Core.Services;

namespace ELearning.Application.Features.Payments.Commands.Callback;

public record CallbackCommand(string provider, Dictionary<string, string> callbackParams, long orderId) : IRequest<Result<string>>;


public class CallbackHandler : IRequestHandler<CallbackCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly PaymentStrategyRouter _router;

    public CallbackHandler(IUnitOfWork unitOfWork, PaymentStrategyRouter router)
    {
        _unitOfWork = unitOfWork;
        _router = router;
    }

    public async Task<Result<string>> Handle(CallbackCommand request, CancellationToken cancellationToken)
    {
        await _unitOfWork.BeginTransactionAsync();
        try
        {
            var provider = _router.Resolve(request.provider);
            var result = await provider.HandleCallbackAsync(request.callbackParams);

            if (!result.Success)
            {
                return Result<string>.Failure("Payment processing failed: " + result.ErrorMessage);
            }

            var order = await _unitOfWork.Repository<Order>().FirstOrDefaultAsync(o => o.Id == request.orderId);
            if (order == null)
            {
                return Result<string>.Failure("Order not found.");
            }
            order.Provider = result.ProviderKey;
            order.TransactionId = result.TransactionId;
            order.Status = OrderStatus.Paid;

            Console.WriteLine($"Thanh toán thành công Order {order.Id} updated with Provider: {order.Provider}, TransactionId: {order.TransactionId}, Status: {order.Status}");

            await _unitOfWork.SaveChangesAsync(cancellationToken);
            await _unitOfWork.CommitAsync(cancellationToken);
            return Result<string>.Success("Payment processed successfully.");
        }
        catch (Exception ex)
        {
            await _unitOfWork.RollbackAsync();
            return Result<string>.Failure("An error occurred while processing the payment: " + ex.Message);
        }
    }
}


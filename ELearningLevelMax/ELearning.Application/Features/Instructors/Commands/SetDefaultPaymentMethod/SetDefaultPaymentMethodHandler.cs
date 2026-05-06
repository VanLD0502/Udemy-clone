using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Instructors.Commands.SetDefaultPaymentMethod;

public record SetDefaultPaymentMethodCommand(long PaymentMethodId) : IRequest<Result<bool>>;

public class SetDefaultPaymentMethodHandler : IRequestHandler<SetDefaultPaymentMethodCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public SetDefaultPaymentMethodHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<bool>> Handle(SetDefaultPaymentMethodCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();

        var paymentMethods = await _unitOfWork.Repository<InstructorPaymentMethod>()
            .GetAllAsync(x => x.InstructorId == userId);

        var target = paymentMethods.FirstOrDefault(x => x.Id == request.PaymentMethodId);
        if (target == null) return Result<bool>.Failure("Payment method not found.");

        foreach (var pm in paymentMethods)
        {
            pm.IsDefault = (pm.Id == request.PaymentMethodId);
            pm.UpdatedAt = DateTime.UtcNow;
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<bool>.Success(true);
    }
}


using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Instructors.Commands.AddPaymentMethod;

public record AddPaymentMethodCommand(
    PayoutProvider Provider,
    string ProviderValue,
    string ProviderDetail,
    string AccountHolderName
) : IRequest<Result<long>>;

public class AddPaymentMethodHandler : IRequestHandler<AddPaymentMethodCommand, Result<long>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public AddPaymentMethodHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<long>> Handle(AddPaymentMethodCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();

        // Limit to 3 payment methods
        var currentCount = await _unitOfWork.Repository<InstructorPaymentMethod>()
            .CountAsync(x => x.InstructorId == userId);

        if (currentCount >= 3)
        {
            return Result<long>.Failure("MAX_PAYMENT_METHODS_REACHED");
        }

        // If this is the first one, set as default
        bool isDefault = currentCount == 0;

        var paymentMethod = new InstructorPaymentMethod
        {
            InstructorId = userId,
            Provider = request.Provider,
            ProviderValue = request.ProviderValue,
            ProviderDetail = request.ProviderDetail,
            AccountHolderName = request.AccountHolderName,
            IsDefault = isDefault,
            CreatedAt = DateTime.UtcNow
        };

        _unitOfWork.Repository<InstructorPaymentMethod>().Add(paymentMethod);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<long>.Success(paymentMethod.Id);
    }
}


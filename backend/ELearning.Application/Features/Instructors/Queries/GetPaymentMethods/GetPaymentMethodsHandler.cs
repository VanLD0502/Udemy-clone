using ELearning.Application.Common;
using ELearning.Application.Features.Instructors.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Instructors.Queries.GetPaymentMethods;

public class GetPaymentMethodsHandler : IRequestHandler<GetPaymentMethodsQuery, Result<List<InstructorPaymentMethodDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetPaymentMethodsHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<List<InstructorPaymentMethodDto>>> Handle(GetPaymentMethodsQuery request, CancellationToken cancellationToken)
    {
        var instructorId = _identityService.GetUserId();

        var paymentMethods = await _unitOfWork.Repository<InstructorPaymentMethod>()
            .GetSelectAsync(
                selector: x => new InstructorPaymentMethodDto
                {
                    Id = x.Id,
                    Provider = x.Provider.ToString(),
                    ProviderValue = x.ProviderValue,
                    AccountHolderName = x.AccountHolderName,
                    IsDefault = x.IsDefault
                },
                predicate: x => x.InstructorId == instructorId,
                orderBy: q => q.OrderByDescending(x => x.IsDefault),
                cancellationToken: cancellationToken
            );

        return Result<List<InstructorPaymentMethodDto>>.Success(paymentMethods);
    }
}

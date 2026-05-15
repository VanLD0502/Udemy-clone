using ELearning.Application.Features.Instructors.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Instructors.Queries.GetPayoutHistory;

public record GetPayoutHistoryQuery : IRequest<Result<List<PayoutHistoryDto>>>;

public class GetPayoutHistoryHandler : IRequestHandler<GetPayoutHistoryQuery, Result<List<PayoutHistoryDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetPayoutHistoryHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<List<PayoutHistoryDto>>> Handle(GetPayoutHistoryQuery request, CancellationToken cancellationToken)
    {
        var instructorId = _identityService.GetUserId();

        var payouts = await _unitOfWork.Repository<PayoutRequest>()
            .GetAllAsync(
                predicate: pr => pr.InstructorId == instructorId,
                orderBy: q => q.OrderByDescending(pr => pr.CreatedAt),
                cancellationToken: cancellationToken,
                includes: new System.Linq.Expressions.Expression<Func<PayoutRequest, object>>[] { pr => pr.InstructorPaymentMethod }
            );

        var history = payouts.Select(pr => new PayoutHistoryDto
        {
            Id = pr.Id,
            Amount = pr.Amount,
            Status = pr.Status.ToString(),
            PaymentProvider = pr.InstructorPaymentMethod.Provider.ToString(),
            ProviderValue = pr.InstructorPaymentMethod.ProviderValue,
            CreatedAt = pr.CreatedAt,
            ProcessedAt = pr.ProcessedAt,
            AdminNote = pr.AdminNote
        }).ToList();

        return Result<List<PayoutHistoryDto>>.Success(history);
    }
}



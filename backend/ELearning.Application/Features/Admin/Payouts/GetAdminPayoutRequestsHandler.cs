using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Admin.Payouts;

public record GetAdminPayoutRequestsQuery(int Page = 1, int PageSize = 10) : IRequest<Result<PagedResult<PayoutRequestDto>>>;

public class PayoutRequestDto
{
    public long Id { get; set; }
    public long InstructorId { get; set; }
    public string InstructorName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Status { get; set; } = string.Empty;
    public string BankInfo { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class GetAdminPayoutRequestsHandler : IRequestHandler<GetAdminPayoutRequestsQuery, Result<PagedResult<PayoutRequestDto>>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetAdminPayoutRequestsHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<PagedResult<PayoutRequestDto>>> Handle(GetAdminPayoutRequestsQuery request, CancellationToken cancellationToken)
    {
        var payouts = await _unitOfWork.Repository<PayoutRequest>()
            .GetPageAsync(
                request.Page, 
                request.PageSize,
                orderBy: q => q.OrderByDescending(p => p.CreatedAt),
                includes: [p => p.Instructor, p => p.InstructorPaymentMethod]
            );

        var count = await _unitOfWork.Repository<PayoutRequest>().CountAsync(p => true);

        var items = payouts.Select(p => new PayoutRequestDto
        {
            Id = p.Id,
            InstructorId = p.InstructorId,
            InstructorName = p.Instructor.UserName ?? "Unknown",
            Amount = p.Amount,
            Status = p.Status.ToString(),
            BankInfo = p.InstructorPaymentMethod != null 
                ? $"{p.InstructorPaymentMethod.Provider}: {p.InstructorPaymentMethod.ProviderValue} ({p.InstructorPaymentMethod.AccountHolderName})"
                : "No payment method",
            CreatedAt = p.CreatedAt ?? DateTime.UtcNow
        }).ToList();

        var pagedResult = new PagedResult<PayoutRequestDto>
        {
            Items = items,
            TotalCount = count,
            Page = request.Page,
            PageSize = request.PageSize
        };

        return Result<PagedResult<PayoutRequestDto>>.Success(pagedResult);
    }
}

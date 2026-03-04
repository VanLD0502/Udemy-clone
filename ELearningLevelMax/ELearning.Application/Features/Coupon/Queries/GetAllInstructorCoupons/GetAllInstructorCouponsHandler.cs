

using System.Security.Principal;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Models.Entities;
using MediatR;

public record GetAllCouponsQuery : IRequest<Result<List<Coupon>>>;

public class GetAllCouponsHandler : IRequestHandler<GetAllCouponsQuery, Result<List<Coupon>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetAllCouponsHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<List<Coupon>>> Handle(GetAllCouponsQuery request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();
        var coupons = await _unitOfWork.Repository<Coupon>().GetAllAsync(predicate: c => c.CreatedBy == userId, cancellationToken: cancellationToken);
        return Result<List<Coupon>>.Success(coupons);
    }
}
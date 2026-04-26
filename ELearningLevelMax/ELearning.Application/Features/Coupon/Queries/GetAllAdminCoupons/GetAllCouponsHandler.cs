using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using MediatR;

namespace ELearning.Application.Features.Coupons.Queries.GetAllCoupons;

public record GetAllCouponsQuery : IRequest<Result<List<Coupon>>>;

public class GetAllCouponsHandler : IRequestHandler<GetAllCouponsQuery, Result<List<Coupon>>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetAllCouponsHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<List<Coupon>>> Handle(GetAllCouponsQuery request, CancellationToken cancellationToken)
    {
        var coupons = await _unitOfWork.Repository<Coupon>().GetAllAsync(cancellationToken: cancellationToken);
        return Result<List<Coupon>>.Success(coupons);
    }
}
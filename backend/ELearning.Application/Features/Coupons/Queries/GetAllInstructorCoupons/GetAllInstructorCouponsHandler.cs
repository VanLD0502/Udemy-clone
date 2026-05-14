using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Coupons.Queries.GetAllInstructorCoupons;

public record GetAllInstructorCouponsQuery(long CourseId) : IRequest<Result<List<Coupon>>>;

public class GetAllInstructorCouponsHandler : IRequestHandler<GetAllInstructorCouponsQuery, Result<List<Coupon>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetAllInstructorCouponsHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<List<Coupon>>> Handle(GetAllInstructorCouponsQuery request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();
        var coupons = await _unitOfWork.Repository<Coupon>().GetAllAsync(
            predicate: c => c.InstructorId == userId && c.CourseId == request.CourseId,
            cancellationToken: cancellationToken
        );
        return Result<List<Coupon>>.Success(coupons);
    }
}



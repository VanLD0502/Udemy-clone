
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using MediatR;

namespace ELearning.Application.Features.Payments.Commands.GoToCheckout;

public record CartItemDto(string Id, string? CouponId);
public record GoToCheckoutCommand(long CourseId, string GlobalCode) : IRequest<Result<string>>;
public class GoToCheckoutHandler : IRequestHandler<GoToCheckoutCommand, Result<string>>
{
    private readonly ICartService _cartService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _currentUserService;
    private readonly ICouponService _couponService;

    public GoToCheckoutHandler(ICartService cartService, IUnitOfWork unitOfWork, IIdentityService currentUserService, ICouponService couponService)
    {
        _cartService = cartService;
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _couponService = couponService;
    }

    public async Task<Result<string>> Handle(GoToCheckoutCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();

        if (request.CourseId > 0)
        {
            var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
            if (course == null) return Result<string>.Failure("Course not found.");
            
            // Logic validation tương tự IsValidCourse trong CreateOrderHandler
            // Có thể bổ sung thêm check trạng thái khóa học, quyền truy cập...
            return Result<string>.Success("Valid for direct checkout");
        }

        var result = await _cartService.ValidateCartSelectedAsync(userId, request.GlobalCode);
        return result;
    }
}

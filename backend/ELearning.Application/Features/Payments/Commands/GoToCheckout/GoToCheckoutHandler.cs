
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using MediatR;

namespace ELearning.Application.Features.Payments.Commands.GoToCheckout;

public record CartItemDto(string Id, string? CouponId);
public record GoToCheckoutCommand(long CourseId, string GlobalCode, string? CourseCouponCode = null) : IRequest<Result<string>>;
public class GoToCheckoutHandler : IRequestHandler<GoToCheckoutCommand, Result<string>>
{
    private readonly ICartService _cartService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _currentUserService;

    public GoToCheckoutHandler(ICartService cartService, IUnitOfWork unitOfWork, IIdentityService currentUserService)
    {
        _cartService = cartService;
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<Result<string>> Handle(GoToCheckoutCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();

        if (request.CourseId > 0)
        {
            var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
            if (course == null) return Result<string>.Failure("Course not found.");
            
            // Validate Course Coupon if provided
            if (!string.IsNullOrEmpty(request.CourseCouponCode))
            {
                var coupon = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == request.CourseCouponCode);
                if (coupon == null || (coupon.CourseId.HasValue && coupon.CourseId != request.CourseId))
                {
                    return Result<string>.Failure("Mã giảm giá không hợp lệ hoặc không áp dụng cho khóa học này.");
                }

                if (coupon.ExpiryDate < DateTime.Now || !coupon.IsActive)
                {
                    return Result<string>.Failure("Mã giảm giá đã hết hạn hoặc không còn hiệu lực.");
                }

                if (coupon.UsageLimit > 0 && coupon.UsedCount >= coupon.UsageLimit)
                {
                    return Result<string>.Failure("Mã giảm giá đã đạt giới hạn sử dụng.");
                }
            }

            // Logic validation tương tự IsValidCourse trong CreateOrderHandler
            // Có thể bổ sung thêm check trạng thái khóa học, quyền truy cập...
            return Result<string>.Success("Valid for direct checkout");
        }

        var result = await _cartService.ValidateCartSelectedAsync(userId, request.GlobalCode);
        return result;
    }
}


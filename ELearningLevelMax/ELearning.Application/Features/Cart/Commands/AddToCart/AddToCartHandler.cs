
using ELearning.Application.Common;
using ELearning.Application.Common.DTOs;
using ELearning.Application.DTOs.Cart;
using ELearning.Application.Features.Carts.Commands.AddToCart;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using ELearning.Domain.Enums;
using ELearning.Models.Entities;
using MapsterMapper;
using MediatR;

namespace ELearning.Application.Features.Carts.Commands.AddToCart;


public record AddToCartCommand(long CourseId, string? CouponCode = null) : IRequest<Result<string>>;
public class AddToCartHandler : IRequestHandler<AddToCartCommand, Result<string>>
{
    public readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _currentUserService;
    private readonly ICartService _cartService;
    private readonly ICacheService _cacheService;

    public AddToCartHandler(IUnitOfWork unitOfWork, IIdentityService currentUserService, ICartService cartService, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _cartService = cartService;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(AddToCartCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();

        var cart = await _unitOfWork.Repository<Cart>()
            .FirstOrDefaultAsync(c => c.UserId == userId, includes: c => c.CartItems!);

        if (cart == null)
        {
            cart = new Cart { UserId = userId };
            _unitOfWork.Repository<Cart>().Add(cart);

            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }
        // 4. Kiểm tra nếu khóa học tồn tại và đã Publish
        var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
        if (course == null || course.Status != CourseStatus.Published)
        {
            return Result<string>.Failure("Course is not available or does not exist");
        }

        // 5. Kiểm tra nếu người mua chính là Giảng viên của khóa học
        if (course.InstructorId == userId)
        {
            return Result<string>.Failure("You cannot buy your own course.");
        }

        // 6. Kiểm tra nếu đã sở hữu (Enrolled)
        var isEnrolled = await _unitOfWork.Repository<Enrollment>()
            .AnyAsync(e => e.UserId == userId && e.CourseId == request.CourseId);
        if (isEnrolled)
        {
            return Result<string>.Failure("You already own this course.");
        }

        // 7. Kiểm tra trùng lặp trong giỏ hàng
        var isExisted = cart.CartItems?.Any(ci => ci.CourseId == request.CourseId) ?? false;
        if (isExisted)
        {
            return Result<string>.Failure("This course is already in your cart");
        }

        long? foundCouponId = null;
        if (!string.IsNullOrEmpty(request.CouponCode))
        {
            var coupon = await _unitOfWork.Repository<Coupon>()
                .FirstOrDefaultAsync(c => c.Code == request.CouponCode && c.ExpiryDate > DateTime.UtcNow);

            if (coupon == null)
            {
                return Result<string>.Failure("Invalid or expired coupon code");
            }
            foundCouponId = coupon.Id;
        }

        var newItem = new CartItem
        {
            CartId = cart.Id,
            CourseId = request.CourseId,
            CouponId = foundCouponId,
            IsSelected = true
        };

        _unitOfWork.Repository<CartItem>().Add(newItem);

        var result = await _unitOfWork.SaveChangesAsync(cancellationToken);
        if (result <= 0)
        {
            return Result<string>.Failure("Failed to add course to cart");
        }

        // 8. Xóa Cache giỏ hàng để lần sau lấy dữ liệu mới
        var cacheKey = $"cart:{userId}";
        await _cacheService.RemoveAsync(cacheKey);

        return Result<string>.Success("Course added to cart successfully");
    }
}

using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Coupons.Commands.ApplyCoupon;


public record ApplyCouponResult(decimal OriginalPrice, decimal DiscountedPrice, decimal DiscountAmount, string Message);

public record ApplyCouponCommand(string Code, long CourseId) : IRequest<Result<ApplyCouponResult>>;

public class ApplyCouponHandler : IRequestHandler<ApplyCouponCommand, Result<ApplyCouponResult>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly IIdentityService _identityService;
    private readonly ICouponService _couponPricingService;

    public ApplyCouponHandler(IUnitOfWork unitOfWork, IPriceMatrixCache priceMatrixCache, IIdentityService identityService, ICouponService couponPricingService)
    {
        _unitOfWork = unitOfWork;
        _priceMatrixCache = priceMatrixCache;
        _identityService = identityService;
        _couponPricingService = couponPricingService;
    }

    public async Task<Result<ApplyCouponResult>> Handle(ApplyCouponCommand request, CancellationToken cancellationToken)
    {
        var coupon = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == request.Code);

        if (coupon == null || (coupon.CourseId.HasValue && coupon.CourseId != request.CourseId))
        {
            return Result<ApplyCouponResult>.Failure("Mã giảm giá không hợp lệ hoặc không áp dụng cho khóa học này.");
        }

        if (coupon.ExpiryDate < DateTime.Now || !coupon.IsActive)
        {
            return Result<ApplyCouponResult>.Failure("Mã giảm giá đã hết hạn hoặc không còn hiệu lực.");
        }

        if (coupon.UsageLimit > 0 && coupon.UsedCount >= coupon.UsageLimit)
        {
            return Result<ApplyCouponResult>.Failure("Mã giảm giá đã đạt giới hạn sử dụng.");
        }

        var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(
            predicate: c => c.Id == request.CourseId,
            includes: [c => c.PriceTier!]
        );
        
        if (course == null)
        {
            return Result<ApplyCouponResult>.Failure("Khóa học không tồn tại.");
        }

        // Áp dụng Price Matrix để lấy giá theo Currency của User
        var currencyCode = _identityService.GetCurrencyCode();
        decimal originalPrice = _priceMatrixCache.GetPrice(course.PriceTierId ?? 0, currencyCode);

        var pricingResult = await _couponPricingService.CalculateDiscountAsync(coupon, course, originalPrice);
        if (!pricingResult.IsSuccess)
        {
            return Result<ApplyCouponResult>.Failure(pricingResult.Message!);
        }

        decimal discountedPrice = pricingResult.Data;
        
        // Đảm bảo giá không âm
        if (discountedPrice < 0) discountedPrice = 0;

        decimal discountAmount = originalPrice - discountedPrice;

        var result = new ApplyCouponResult(originalPrice, discountedPrice, discountAmount, "Áp dụng mã giảm giá thành công.");

        return Result<ApplyCouponResult>.Success(result);
    }
}


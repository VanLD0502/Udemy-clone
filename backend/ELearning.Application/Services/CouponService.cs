using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;

namespace ELearning.Application.Services;

public class CouponService : ICouponService
{
    private readonly ICouponCache _couponCache;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public CouponService(ICouponCache couponCache, IUnitOfWork unitOfWork, IPriceMatrixCache priceMatrixCache, IIdentityService identityService)
    {
        _couponCache = couponCache;
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _priceMatrixCache = priceMatrixCache;
    }

    public async Task AddGlobalCouponAsync(Coupon coupon)
    {
        var expiry = coupon.ExpiryDate - DateTime.UtcNow;
        if (expiry.TotalSeconds > 0)
        {
            await _couponCache.SetGlobalCouponAsync(coupon, expiry);
        }
    }

    public async Task<Coupon?> GetGlobalCouponAsync()
    {
        return await _couponCache.GetGlobalCouponAsync();
    }

    public async Task<Dictionary<string, Coupon>> GetCouponsAsync(List<string> codes)
    {
        var distinctCodes = codes.Where(c => !string.IsNullOrWhiteSpace(c)).Distinct().ToList();
        if (!distinctCodes.Any()) return new Dictionary<string, Coupon>();

        var cachedCoupons = await _couponCache.GetCouponsAsync(distinctCodes);
        var result = cachedCoupons.ToDictionary(c => c.Code, StringComparer.OrdinalIgnoreCase);

        var missingCodes = distinctCodes.Except(result.Keys, StringComparer.OrdinalIgnoreCase).ToList();
        
        if (missingCodes.Any())
        {
            var dbCoupons = await _unitOfWork.Repository<Coupon>()
                .GetAllAsync(c => missingCodes.Contains(c.Code) && c.ExpiryDate > DateTime.UtcNow);

            var validDbCoupons = dbCoupons.Where(c => c.IsActive).ToList();

            foreach (var dbCoupon in validDbCoupons)
            {
                result[dbCoupon.Code] = dbCoupon;
            }

            if (validDbCoupons.Any())
            {
                await _couponCache.SetCouponsAsync(validDbCoupons);
            }
        }

        return result;
    }

    public Task<Result<decimal>> CalculateDiscountAsync(Coupon coupon, Course course, decimal basePrice)
    {
        // 1. Check Course Context
        if (coupon.CourseId.HasValue && coupon.CourseId != course.Id)
        {
            return Task.FromResult(Result<decimal>.Failure("Mã giảm giá không hợp lệ hoặc không áp dụng cho khóa học này."));
        }

        // 2. Check Expiry and Active Status
        if (coupon.ExpiryDate < DateTime.UtcNow || !coupon.IsActive)
        {
            return Task.FromResult(Result<decimal>.Failure("Mã giảm giá đã hết hạn hoặc không còn hiệu lực."));
        }

        // 3. Check Usage Limits
        if (coupon.UsageLimit > 0 && coupon.UsedCount >= coupon.UsageLimit)
        {
            return Task.FromResult(Result<decimal>.Failure("Mã giảm giá đã đạt giới hạn sử dụng."));
        }

        // 4. Calculate Final Price
        var currencyCode = _identityService.GetCurrencyCode();
        decimal finalPrice = basePrice;

        switch (coupon.Type)
        {
            case CouponType.FixedPrice:
                finalPrice = coupon.DiscountValue; // Or Math.Max(0, basePrice - coupon.DiscountValue) depending on business rule. Assuming fixed price replacement.
                break;
            case CouponType.Percentage:
                decimal rawDiscountedPrice = basePrice * (1 - coupon.DiscountValue / 100);
                finalPrice = _priceMatrixCache.GetNearestTierPrice(rawDiscountedPrice, currencyCode);
                break;
            case CouponType.Free:
                finalPrice = 0;
                break;
            case CouponType.TierMapping:
                int targetTierId = (int)coupon.DiscountValue;
                finalPrice = _priceMatrixCache.GetPrice(targetTierId, currencyCode);
                break;
        }

        return Task.FromResult(Result<decimal>.Success(finalPrice));
    }
}


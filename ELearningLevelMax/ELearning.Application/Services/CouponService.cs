using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;

namespace ELearning.Application.Services;

public class CouponService : ICouponService
{
    private readonly ICouponCache _couponCache;
    private readonly IUnitOfWork _unitOfWork;

    public CouponService(ICouponCache couponCache, IUnitOfWork unitOfWork)
    {
        _couponCache = couponCache;
        _unitOfWork = unitOfWork;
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
}


using ELearning.Domain.Entities;

namespace ELearning.Application.Interfaces;

public interface ICouponCache
{
    Task SetGlobalCouponAsync(Coupon coupon, TimeSpan expiry);
    Task<Coupon?> GetGlobalCouponAsync();
    
    Task SetCouponsAsync(IEnumerable<Coupon> coupons);
    Task<List<Coupon>> GetCouponsAsync(List<string> codes);
}


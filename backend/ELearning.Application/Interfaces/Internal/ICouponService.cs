
using ELearning.Application.Common;
using ELearning.Domain.Entities;

namespace ELearning.Application.Interfaces;

public interface ICouponService
{
    Task AddGlobalCouponAsync(Coupon coupon);
    Task<Coupon?> GetGlobalCouponAsync();
    Task<Dictionary<string, Coupon>> GetCouponsAsync(List<string> codes);
    Task<Result<decimal>> CalculateDiscountAsync(Coupon coupon, Course course, decimal basePrice);

}


using ELearning.Domain.Entities;
using ELearning.Models.Entities;

namespace ELearning.Application.Interfaces;

public interface ICouponService
{
    Task AddGlobalCouponAsync(Coupon coupon);
    Task<Coupon?> GetGlobalCouponAsync();
    Task<Dictionary<string, Coupon>> GetCouponsAsync(List<string> codes);
}
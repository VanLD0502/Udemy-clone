
using ELearning.Models.Entities;

namespace ELearning.Application.Interfaces;

public interface ICouponService
{
    Task AddGlobalCouponAsymc(Coupon coupon);
    public Task<Coupon?> GetGlobalCouponAsync();
    public Task<Dictionary<string, Coupon>> GetCouponsAsync(List<string> codes);
}
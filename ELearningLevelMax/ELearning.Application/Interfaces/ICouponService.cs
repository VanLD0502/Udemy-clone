
using ELearning.Models.Entities;

namespace ELearning.Application.Interfaces;

public interface ICouponService
{
    Task AddCouponAsync(Coupon coupon);
    public Task<(string code, decimal discountValue)?> GetBestActiveCouponAsync();
    public Task<Dictionary<string, Coupon>> GetCouponsAsync(List<string> codes);
}
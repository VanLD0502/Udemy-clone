using ELearning.Application.Common;
using System.Text.Json;
using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using StackExchange.Redis;

namespace ELearning.Infrastructure.Services;

public class CouponCacheService : ICouponCache
{
    private readonly IDatabase _db;
    private const string GlobalCouponsKey = "global_coupons";

    public CouponCacheService(IConnectionMultiplexer redis)
    {
        _db = redis.GetDatabase();
    }

    public async Task<Coupon?> GetGlobalCouponAsync()
    {
        string json = (await _db.StringGetAsync(GlobalCouponsKey)).ToString();
        if (string.IsNullOrEmpty(json)) return null;

        return JsonSerializer.Deserialize<Coupon>(json);
    }

    public async Task SetGlobalCouponAsync(Coupon coupon, TimeSpan expiry)
    {
        if (expiry.TotalSeconds <= 0) return;
        string json = JsonSerializer.Serialize(coupon);
        await _db.StringSetAsync(GlobalCouponsKey, json, expiry);
    }

    public async Task<List<Coupon>> GetCouponsAsync(List<string> codes)
    {
        var distinctCodes = codes.Where(c => !string.IsNullOrWhiteSpace(c)).Distinct().ToList();
        if (!distinctCodes.Any()) return new List<Coupon>();

        var keys = distinctCodes.Select(code => (RedisKey)$"coupon:{code}").ToArray();
        var values = await _db.StringGetAsync(keys);

        var result = new List<Coupon>();
        foreach (var val in values)
        {
            if (val.HasValue)
            {
                var coupon = JsonSerializer.Deserialize<Coupon>(val!);
                if (coupon != null)
                {
                    result.Add(coupon);
                }
            }
        }
        return result;
    }

    public async Task SetCouponsAsync(IEnumerable<Coupon> coupons)
    {
        var tasks = new List<Task>();
        foreach (var coupon in coupons)
        {
            var expiry = coupon.ExpiryDate - DateTime.UtcNow;
            if (expiry.TotalSeconds > 0)
            {
                tasks.Add(_db.StringSetAsync($"coupon:{coupon.Code}", JsonSerializer.Serialize(coupon), expiry));
            }
        }
        await Task.WhenAll(tasks);
    }
}



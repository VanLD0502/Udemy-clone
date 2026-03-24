

using System.Text.Json;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Models.Entities;
using Microsoft.Extensions.Caching.Distributed;
using StackExchange.Redis;
namespace ELearning.Infrastructure.Services;

public class CouponService : ICouponService
{
    private readonly IDatabase _db;
    private readonly IUnitOfWork _unitOfWork;
    private const string GlobalCouponsKey = "global_coupons";
    private const string ExpiryKey = "coupon_expiry";

    public CouponService(IConnectionMultiplexer redis, IUnitOfWork unitOfWork)
    {
        _db = redis.GetDatabase();
        _unitOfWork = unitOfWork;
    }

    public async Task<Coupon?> GetGlobalCouponAsync()
    {
        string json = (await _db.StringGetAsync(GlobalCouponsKey)).ToString();

        if (string.IsNullOrEmpty(json)) return null;

        var data = JsonSerializer.Deserialize<Coupon>(json);
        return data;
    }

    public async Task AddGlobalCouponAsymc(Coupon coupon)
    {
        TimeSpan expiry = coupon.ExpiryDate - DateTime.UtcNow;

        if (expiry.TotalSeconds <= 0) return;

        string json = JsonSerializer.Serialize(coupon);
        await _db.StringSetAsync(GlobalCouponsKey, json, expiry);
    }

    public async Task<Dictionary<string, Coupon>> GetCouponsAsync(List<string> codes)
    {
        var result = new Dictionary<string, Coupon>();
        var distinctCodes = codes.Distinct().ToList();

        var keys = distinctCodes.Select(code => (RedisKey)$"coupon:{code}").ToArray();
        var values = await _db.StringGetAsync(keys);

        var missingCodes = new List<string>();

        for (int i = 0; i < distinctCodes.Count; i++)
        {
            var code = distinctCodes[i];
            var couponCache = values[i];

            if (couponCache.HasValue)
            {
                result[code] = JsonSerializer.Deserialize<Coupon>(couponCache!)!;
            }
            else
            {
                missingCodes.Add(code);
            }
        }

        if (missingCodes.Any())
        {
            var couponsFromDb = await _unitOfWork.Repository<Coupon>()
                .GetAllAsync(c => missingCodes.Contains(c.Code) && c.ExpiryDate > DateTime.UtcNow);

            var tasks = new List<Task>();
            foreach (var coupon in couponsFromDb)
            {
                result[coupon.Code] = coupon;

                var expiry = coupon.ExpiryDate - DateTime.UtcNow;
                if (expiry.TotalSeconds > 0)
                {
                    tasks.Add(_db.StringSetAsync($"coupon:{coupon.Code}",
                        JsonSerializer.Serialize(coupon), expiry));
                }
            }
            await Task.WhenAll(tasks);
        }

        return result;
    }

}
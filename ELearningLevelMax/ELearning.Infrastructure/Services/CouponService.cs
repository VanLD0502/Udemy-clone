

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
    private const string CouponKey = "global_coupons";
    private const string ExpiryKey = "coupon_expiry";

    public CouponService(IConnectionMultiplexer redis, IUnitOfWork unitOfWork)
    {
        _db = redis.GetDatabase();
        _unitOfWork = unitOfWork;
    }

    public async Task<(string code, decimal discountValue)?> GetBestActiveCouponAsync()
    {
        long now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();

        // Lấy danh sách mã từ cao xuống thấp theo Score (mức giảm)
        var candidates = await _db.SortedSetRangeByRankWithScoresAsync(
            CouponKey, 0, -1, Order.Descending);

        foreach (var entry in candidates)
        {
            string code = entry.Element!;

            // Kiểm tra thời gian hết hạn của mã này
            double? expiryScore = await _db.SortedSetScoreAsync(ExpiryKey, code);

            if (expiryScore.HasValue && expiryScore.Value > now)
            {
                return (code, (decimal)entry.Score); // Trả về mã tốt nhất đầu tiên còn hạn
            }
            else
            {
                // Nếu hết hạn, "thu hồi" (xóa) khỏi Redis ngay lập tức
                await _db.SortedSetRemoveAsync(CouponKey, code);
                await _db.SortedSetRemoveAsync(ExpiryKey, code);
            }
        }

        return null; // Không có mã nào hợp lệ
    }

    public async Task AddCouponAsync(Coupon coupon)
    {
        if (coupon.Type != CouponType.Global && coupon.Type != CouponType.AutoApplied)
            throw new ArgumentException("Only global and auto-applied coupons can be added to Redis.");


        var unixExpiry = new DateTimeOffset(coupon.ExpiryDate).ToUnixTimeSeconds();

        if (coupon.Type == CouponType.AutoApplied)
        {
            string autoKey = $"auto_applied:{coupon.CourseId}";

            // Serialize đối tượng coupon thành chuỗi JSON
            string couponJson = JsonSerializer.Serialize(coupon);

            TimeSpan expiry = coupon.ExpiryDate - DateTime.Now;
            if (expiry.TotalSeconds > 0)
            {
                await _db.StringSetAsync(autoKey, couponJson, expiry);
            }
        }
        else
        {
            await _db.SortedSetAddAsync(CouponKey, coupon.Code, (double)coupon.DiscountValue);
            await _db.SortedSetAddAsync(ExpiryKey, coupon.Code, unixExpiry);
        }
    }

    public async Task<Dictionary<string, Coupon>> GetCouponsAsync(List<string> codes)
    {
        var result = new Dictionary<string, Coupon>();

        var missingCodes = new List<string>();

        // 🔹 1. Lấy từ Redis
        foreach (var code in codes.Distinct())
        {
            var coupon = await _db.StringGetAsync($"coupon:{code}");

            if (coupon.HasValue)
            {
                var couponObj = JsonSerializer.Deserialize<Coupon>(coupon!);
                result[code] = couponObj!;
            }
            else
            {
                missingCodes.Add(code);
            }
        }

        // 🔹 2. Fallback DB
        if (missingCodes.Any())
        {
            var couponsFromDb = await _unitOfWork.Repository<Coupon>()
                .GetAllAsync(c => missingCodes.Contains(c.Code) && c.ExpiryDate > DateTime.UtcNow);

            foreach (var coupon in couponsFromDb)
            {
                result[coupon.Code] = coupon;

                // set lại Redis (best effort)
                await _db.StringSetAsync($"coupon:{coupon.Code}", JsonSerializer.Serialize(coupon),
                    coupon.ExpiryDate - DateTime.UtcNow);
            }
        }

        return result;
    }
}
using ELearning.Application.Common.DTOs; // ensure CartItemResponse lives here
using ELearning.Application.DTOs.Cart;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;

public class CartService : ICartService
{
    private readonly ICouponService _couponService;
    private readonly ICacheService _cacheService;
    private readonly IUnitOfWork _unitOfWork;

    public CartService(
        ICouponService couponService,
        ICacheService cacheService,
        IUnitOfWork unitOfWork)
    {
        _couponService = couponService;
        _cacheService = cacheService;
        _unitOfWork = unitOfWork;
    }

    public async Task<List<CartItemResponse>> CalculateCartAsync(CartList cart)
    {
        var now = DateTime.UtcNow;

        // 1. load course info (cache-aside). NOTE: you can optimize by MGET/pipeline later
        // var courseIds = cart.CartItems.Select(ci => ci.CourseId).Distinct().ToList();
        // var courses = new Dictionary<Guid, Course>();
        // foreach (var id in courseIds)
        // {
        //     var key = $"course:{id}";
        //     var course = await _cacheService.GetAsync<Course>(key);
        //     if (course == null)
        //     {
        //         course = await _unitOfWork.Repository<Course>().GetByIdAsync(id);
        //         if (course != null)
        //         {
        //             // best-effort cache
        //             await _cacheService.SetAsync(key, course, TimeSpan.FromMinutes(30));
        //         }
        //     }

        //     if (course != null)
        //         courses[id] = course;
        // }

        // // 2. load coupons referenced in cart (dedup)
        // var codes = cart.CartItems
        //     .Where(i => !string.IsNullOrEmpty(i.CouponCode))
        //     .Select(i => i.CouponCode!)
        //     .Distinct()
        //     .ToList();

        var courseIds = cart.CartItems.Select(ci => ci.CourseId).ToList();

        var courses = await _unitOfWork.Repository<Course>().GetAllAsync(c => courseIds.Contains(c.Id), includes: c => c.PriceTier!);

        var courseDict = courses.ToDictionary(c => c.Id);


        // 🔹 2. lấy coupon
        var codes = cart.CartItems
            .Where(i => !string.IsNullOrEmpty(i.Coupon?.Code))
            .Select(i => i.Coupon!.Code)
            .Distinct()
            .ToList();


        var couponDict = await _couponService.GetCouponsAsync(codes);

        // 3. build response items
        var result = new List<CartItemResponse>();

        foreach (var item in cart.CartItems)
        {
            courseDict.TryGetValue(item.CourseId, out var course);

            var price = course?.PriceTier!.Price ?? 0;
            var discount = 0m;
            var isValid = true;
            string? error = null;

            var couponCode = item.Coupon?.Code;
            if (!string.IsNullOrEmpty(couponCode))
            {
                if (!couponDict.TryGetValue(couponCode, out var coupon))
                {
                    isValid = false;
                    error = "Coupon không tồn tại";
                }
                else if (!coupon.IsActive)
                {
                    isValid = false;
                    error = "Coupon bị vô hiệu";
                }
                else if (coupon.ExpiryDate < now)
                {
                    isValid = false;
                    error = "Coupon hết hạn";
                }
                else
                {
                    discount = coupon.DiscountValue;
                }
            }

            result.Add(new CartItemResponse
            {
                Id = item.Id,
                CourseId = item.CourseId,
                Title = course?.Title ?? "",
                Price = price,
                Thumbnail = course?.ThumbnailKey ?? "",
                Discount = discount,
                CouponCode = couponCode ?? "",
                IsCouponValid = isValid,
                Error = error
            });
        }

        return result;
    }
}
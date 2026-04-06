using ELearning.Application.Common;
using ELearning.Application.Common.DTOs; // ensure CartItemResponse lives here
using ELearning.Application.DTOs.Cart;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using ELearning.Models.Entities;
using FluentValidation;
using Microsoft.VisualBasic;

public class CartService : ICartService
{
    private readonly ICouponService _couponService;
    private readonly ICacheService _cacheService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly IIdentityService _identityService;

    public CartService(
        ICouponService couponService,
        ICacheService cacheService,
        IUnitOfWork unitOfWork,
        IPriceMatrixCache priceMatrixCache,
        IIdentityService identityService)
    {
        _couponService = couponService;
        _cacheService = cacheService;
        _unitOfWork = unitOfWork;
        _priceMatrixCache = priceMatrixCache;
        _identityService = identityService;
    }

    public async Task<List<CartItemResponse>> CalculateCartAsync(List<CartItem> cartItems)
    {
        var userId = _identityService.GetUserId();
        var user = await _unitOfWork.Repository<AppUser>().FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null) throw new Exception("User not found");

        var currencyCode = user.CurrencyCode ?? "VND";
        if (!cartItems.Any()) return new List<CartItemResponse>();

        var now = DateTime.UtcNow;

        var courseIds = cartItems.Select(ci => ci.CourseId).Distinct().ToList();
        var courses = await _unitOfWork.Repository<Course>()
            .GetAllAsync(c => courseIds.Contains(c.Id), includes: c => c.PriceTier!);
        var courseDict = courses.ToDictionary(c => c.Id);


        var couponIds = cartItems
            .Where(i => i.CouponId != 0)
            .Select(i => i.CouponId)
            .Distinct()
            .ToList();

        var couponDict = new Dictionary<long, Coupon>();
        if (couponIds.Any())
        {
            var coupons = await _unitOfWork.Repository<Coupon>()
                .GetAllAsync(c => couponIds.Contains(c.Id));
            couponDict = coupons.ToDictionary(c => c.Id);
        }

        var result = new List<CartItemResponse>();

        foreach (var item in cartItems)
        {
            courseDict.TryGetValue(item.CourseId, out var course);

            var price = _priceMatrixCache.GetPrice(course?.PriceTierId ?? 0, currencyCode);
            var discount = 0m;
            var isValid = true;
            string? error = null;
            string couponCode = "";

            if (item.CouponId != 0 && couponDict.TryGetValue(item.CouponId ?? -1, out var coupon))
            {
                couponCode = coupon.Code; // Lấy Code để trả về Frontend

                if (!coupon.IsActive)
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
            else if (item.CouponId != 0)
            {
                isValid = false;
                error = "Coupon không tồn tại";
            }

            result.Add(new CartItemResponse
            {
                Id = item.Id,
                CourseId = item.CourseId,
                Title = course?.Title ?? "",
                Price = price,
                Thumbnail = course?.ThumbnailKey ?? "",
                Discount = discount,
                CouponCode = couponCode,
                IsCouponValid = isValid,
                Error = error
            });
        }

        return result;
    }

    private async Task<Result<Dictionary<string, Coupon>>> GetValidCouponDictAsync(List<string> couponCodes)
    {
        var distinctCodes = couponCodes
            .Where(c => !string.IsNullOrWhiteSpace(c))
            .Select(c => c.Trim())
            .Distinct()
            .ToList();

        if (!distinctCodes.Any()) return Result<Dictionary<string, Coupon>>.Success(new Dictionary<string, Coupon>());

        var coupons = await _unitOfWork.Repository<Coupon>()
            .GetAllAsync(c => distinctCodes.Contains(c.Code));

        if (coupons.Count < distinctCodes.Count)
        {
            var foundCodes = coupons.Select(c => c.Code).ToList();
            var missing = distinctCodes.Except(foundCodes, StringComparer.OrdinalIgnoreCase);
            throw new Exception($"Các Mã không tồn tại: {string.Join(", ", missing)}");
        }
        return Result<Dictionary<string, Coupon>>.Success(coupons.ToDictionary(c => c.Code, StringComparer.OrdinalIgnoreCase));
    }

    public async Task<Result<string>> ValidateCartSelectedAsync(long UserId, long GlobalCouponId)
    {
        var cart = await _unitOfWork.Repository<Cart>().FirstOrDefaultAsync(c => c.UserId == UserId, includes: c => c.CartItems!);
        var cartItems = cart?.CartItems.Where(ci => ci.IsSelected).ToList() ?? new List<CartItem>();
        if (!cartItems.Any())
        {
            return Result<string>.Failure("No items selected for checkout");
        }
        var globalCoupon = await _couponService.GetGlobalCouponAsync();

        if (globalCoupon == null || globalCoupon.Id != GlobalCouponId)
        {
            return Result<string>.Failure("Coupon code is invalid or expired");
        }

        return Result<string>.Success("Cart validation passed");
    }

}
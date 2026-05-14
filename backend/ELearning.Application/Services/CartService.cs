using ELearning.Application.Features.Carts.DTOs;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;


namespace ELearning.Application.Services;

public class CartService : ICartService
{
    private readonly ICouponService _couponService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly IIdentityService _identityService;

    public CartService(
        ICouponService couponService,
        IUnitOfWork unitOfWork,
        IPriceMatrixCache priceMatrixCache,
        IIdentityService identityService)
    {
        _couponService = couponService;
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

        // 1. Fetch courses
        var courseIds = cartItems.Select(ci => ci.CourseId).Distinct().ToList();
        var courses = await _unitOfWork.Repository<Course>()
            .GetAllAsync(c => courseIds.Contains(c.Id), includes: [c => c.PriceTier!, c => c.Instructor]);
        var courseDict = courses.ToDictionary(c => c.Id);

        // 2. Fetch coupons attached to cart items
        var couponIds = cartItems.Where(i => i.CouponId != 0).Select(i => i.CouponId).Distinct().ToList();
        var couponDict = new Dictionary<long, Coupon>();
        if (couponIds.Any())
        {
            var coupons = await _unitOfWork.Repository<Coupon>().GetAllAsync(c => couponIds.Contains(c.Id));
            couponDict = coupons.ToDictionary(c => c.Id);
        }

        // 3. Fetch Global Coupon
        var globalCoupon = await _couponService.GetGlobalCouponAsync();

        var result = new List<CartItemResponse>();

        foreach (var item in cartItems)
        {
            courseDict.TryGetValue(item.CourseId, out var course);
            var tierToGet = course?.PriceTierId ?? 0;
            var basePrice = _priceMatrixCache.GetPrice(tierToGet, currencyCode);

            decimal instructorDiscountedPrice = basePrice;
            string? instructorCouponCode = null;
            bool isInstructorCouponValid = false;
            string? instructorError = null;

            // --- A. Calculate with Instructor Coupon ---
            if (item.CouponId != 0 && couponDict.TryGetValue(item.CouponId ?? -1, out var instCoupon))
            {
                instructorCouponCode = instCoupon.Code;
                
                if (!instCoupon.IsActive) { instructorError = "Coupon disabled"; }
                else if (instCoupon.ExpiryDate < now) { instructorError = "Coupon expired"; }
                else if (instCoupon.UsageLimit > 0 && instCoupon.UsedCount >= instCoupon.UsageLimit) { instructorError = "Coupon limit reached"; }
                else if (instCoupon.CourseId != null && instCoupon.CourseId != item.CourseId) { instructorError = "Invalid for this course"; }
                else 
                {
                    isInstructorCouponValid = true;
                    instructorDiscountedPrice = instCoupon.CalculateDiscountedPrice(basePrice);
                }
            }

            // --- B. Calculate with Global Coupon ---
            decimal globalDiscountedPrice = basePrice;
            bool isGlobalAvailable = false;

            if (globalCoupon != null && globalCoupon.IsValid(item.CourseId, now))
            {
                globalDiscountedPrice = globalCoupon.CalculateDiscountedPrice(basePrice);
                isGlobalAvailable = true;
            }

            // --- C. Select Best Price ---
            decimal finalPrice = basePrice;
            string? finalCouponCode = null;
            bool finalCouponValid = false;
            string? finalError = null;

            if (isInstructorCouponValid && isGlobalAvailable)
            {
                if (instructorDiscountedPrice <= globalDiscountedPrice)
                {
                    finalPrice = instructorDiscountedPrice;
                    finalCouponCode = instructorCouponCode;
                    finalCouponValid = true;
                }
                else
                {
                    finalPrice = globalDiscountedPrice;
                    finalCouponCode = globalCoupon!.Code;
                    finalCouponValid = true;
                }
            }
            else if (isInstructorCouponValid)
            {
                finalPrice = instructorDiscountedPrice;
                finalCouponCode = instructorCouponCode;
                finalCouponValid = true;
            }
            else if (isGlobalAvailable)
            {
                finalPrice = globalDiscountedPrice;
                finalCouponCode = globalCoupon!.Code;
                finalCouponValid = true;
            }
            else
            {
                finalPrice = basePrice;
                finalCouponCode = instructorCouponCode;
                finalCouponValid = false;
                finalError = instructorError;
            }

            result.Add(new CartItemResponse
            {
                Id = item.Id,
                CourseId = item.CourseId,
                Title = course?.Title ?? "",
                PriceBeforeDiscount = basePrice,
                DiscountedPrice = finalPrice,
                Thumbnail = course?.ThumbnailKey ?? "",
                Discount = basePrice - finalPrice,
                CouponCode = finalCouponCode,
                IsCouponValid = finalCouponValid,
                Error = finalError,
                InstructorName = course?.Instructor?.FullName ?? "Unknown Instructor",
                Slug = course?.Slug ?? "",
                IsSelected = item.IsSelected,
                BasePriceInfo = _priceMatrixCache.GetPriceResponseFromAmount(basePrice, currencyCode),
                DiscountedPriceInfo = _priceMatrixCache.GetPriceResponseFromAmount(finalPrice, currencyCode)
            });
        }

        return result;
    }

    public async Task<Result<string>> ValidateCartSelectedAsync(long UserId, string GlobalCode)
    {
        var cart = await _unitOfWork.Repository<Cart>().FirstOrDefaultAsync(c => c.UserId == UserId, includes: c => c.CartItems!);
        var cartItems = cart?.CartItems.Where(ci => ci.IsSelected).ToList() ?? new List<CartItem>();
        if (!cartItems.Any())
        {
            return Result<string>.Failure("No items selected for checkout");
        }

        if (!string.IsNullOrWhiteSpace(GlobalCode))
        {
            var globalCoupon = await _couponService.GetGlobalCouponAsync();

            if (globalCoupon == null || !globalCoupon.Code.Equals(GlobalCode, StringComparison.OrdinalIgnoreCase))
            {
                return Result<string>.Failure("Coupon code has changed, is invalid or expired. Please refresh your cart.");
            }
        }

        return Result<string>.Success("Cart validation passed");
    }
}






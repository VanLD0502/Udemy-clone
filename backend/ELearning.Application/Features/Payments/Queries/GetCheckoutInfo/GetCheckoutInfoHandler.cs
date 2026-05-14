using ELearning.Application.Common;
using ELearning.Application.Features.Carts.DTOs;
using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using MediatR;

namespace ELearning.Application.Features.Payments.Queries.GetCheckoutInfo;

public record GetCheckoutInfoQuery(long CourseId = 0, string? GlobalCouponCode = null, string? CourseCouponCode = null) : IRequest<Result<CheckoutInfoDto>>;

public class CheckoutInfoDto
{
    public List<CartItemResponse> Items { get; set; } = new();
    public decimal OriginalTotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalPrice { get; set; }
    public string CurrencyCode { get; set; } = string.Empty;
    public string FormattedOriginalTotal { get; set; } = string.Empty;
    public string FormattedTotalPrice { get; set; } = string.Empty;
}

public class GetCheckoutInfoHandler : IRequestHandler<GetCheckoutInfoQuery, Result<CheckoutInfoDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICartService _cartService;
    private readonly IIdentityService _identityService;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly ICouponCache _couponCache;

    public GetCheckoutInfoHandler(
        IUnitOfWork unitOfWork,
        ICartService cartService,
        IIdentityService identityService,
        IPriceMatrixCache priceMatrixCache,
        ICouponCache couponCache)
    {
        _unitOfWork = unitOfWork;
        _cartService = cartService;
        _identityService = identityService;
        _priceMatrixCache = priceMatrixCache;
        _couponCache = couponCache;
    }

    public async Task<Result<CheckoutInfoDto>> Handle(GetCheckoutInfoQuery request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();
        var currencyCode = _identityService.GetCurrencyCode();
        List<CartItem> itemsToCalculate = new();

        if (request.CourseId > 0)
        {
            // Direct Buy
            var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
            if (course == null) return Result<CheckoutInfoDto>.Failure("Course not found.");

            long? couponId = 0;
            if (!string.IsNullOrEmpty(request.CourseCouponCode))
            {
                var coupon = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == request.CourseCouponCode);
                if (coupon != null && coupon.IsValid(request.CourseId, DateTime.UtcNow))
                {
                    couponId = coupon.Id;
                }
            }

            itemsToCalculate.Add(new CartItem { CourseId = request.CourseId, CouponId = couponId, IsSelected = true });
        }
        else
        {
            // From Cart
            var cart = await _unitOfWork.Repository<Cart>().FirstOrDefaultAsync(c => c.UserId == userId, includes: c => c.CartItems!);
            if (cart == null || cart.CartItems == null || !cart.CartItems.Any(ci => ci.IsSelected))
            {
                return Result<CheckoutInfoDto>.Failure("No items selected for checkout.");
            }
            itemsToCalculate = cart.CartItems.Where(ci => ci.IsSelected).ToList();
        }

        var calculatedItems = await _cartService.CalculateCartAsync(itemsToCalculate);
        
        // Final response construction
        var dto = new CheckoutInfoDto
        {
            Items = calculatedItems,
            OriginalTotal = calculatedItems.Sum(i => i.PriceBeforeDiscount),
            TotalPrice = calculatedItems.Sum(i => i.DiscountedPrice),
            CurrencyCode = currencyCode
        };
        dto.DiscountAmount = dto.OriginalTotal - dto.TotalPrice;
        
        var originalTotalInfo = _priceMatrixCache.GetPriceResponseFromAmount(dto.OriginalTotal, currencyCode);
        var totalPriceInfo = _priceMatrixCache.GetPriceResponseFromAmount(dto.TotalPrice, currencyCode);
        
        dto.FormattedOriginalTotal = originalTotalInfo.FormattedPrice;
        dto.FormattedTotalPrice = totalPriceInfo.FormattedPrice;

        return Result<CheckoutInfoDto>.Success(dto);
    }
}

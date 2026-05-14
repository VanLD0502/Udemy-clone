using ELearning.Application.Features.Carts.DTOs;
using ELearning.Application.Features.Courses.DTOs;

using ELearning.Application.Common;

namespace ELearning.Application.Features.Carts.Queries.GetCartList;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using MediatR;






public class CartResponse
{
    public string GlobalCode { get; set; } = "";
    public decimal GlobalDiscount { get; set; }
    public List<CartItemResponse> Items { get; set; } = new();

    public PriceResponseDto OriginalTotalInfo { get; set; } = new();
    public PriceResponseDto TotalDiscountInfo { get; set; } = new();
    public PriceResponseDto GrandTotalInfo { get; set; } = new();
    public PriceResponseDto AllItemsTotalInfo { get; set; } = new();
}

public record GetCartListQuery : IRequest<Result<CartResponse>>;

public class GetCartListHandler : IRequestHandler<GetCartListQuery, Result<CartResponse>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _currentUserService;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly ICouponService _couponService;
    private readonly ICartService _cartService;

    public GetCartListHandler(IUnitOfWork unitOfWork, IIdentityService currentUserService, IPriceMatrixCache priceMatrixCache, ICouponService couponService, ICartService cartService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _priceMatrixCache = priceMatrixCache;
        _couponService = couponService;
        _cartService = cartService;
    }

    public async Task<Result<CartResponse>> Handle(GetCartListQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();
        var user = await _unitOfWork.Repository<AppUser>().FirstOrDefaultAsync(u => u.Id == userId);
        var currencyCode = user?.CurrencyCode ?? "VND";

        var cart = await _unitOfWork.Repository<Cart>().GetAllAsync(c => c.UserId == userId, includes: c => c.CartItems!);
        var cartItems = cart.SelectMany(c => c.CartItems).ToList();

        var cartResponseFromDb = await _cartService.CalculateCartAsync(cartItems);
        var bestCoupon = await _couponService.GetGlobalCouponAsync();

        // Tính tổng cho các item được chọn
        var selectedItems = cartResponseFromDb.Where(i => i.IsSelected).ToList();
        var originalTotal = selectedItems.Sum(i => i.PriceBeforeDiscount);
        var grandTotal = selectedItems.Sum(i => i.DiscountedPrice);
        var totalDiscount = originalTotal - grandTotal;

        // Tính tổng cho toàn bộ item (phục vụ HeaderCart)
        var allItemsTotal = cartResponseFromDb.Sum(i => i.DiscountedPrice);

        return Result<CartResponse>.Success(new CartResponse
        {
            GlobalCode = bestCoupon?.Code ?? string.Empty,
            GlobalDiscount = bestCoupon?.DiscountValue ?? 0,
            Items = cartResponseFromDb,
            OriginalTotalInfo = _priceMatrixCache.GetPriceResponseFromAmount(originalTotal, currencyCode),
            TotalDiscountInfo = _priceMatrixCache.GetPriceResponseFromAmount(totalDiscount, currencyCode),
            GrandTotalInfo = _priceMatrixCache.GetPriceResponseFromAmount(grandTotal, currencyCode),
            AllItemsTotalInfo = _priceMatrixCache.GetPriceResponseFromAmount(allItemsTotal, currencyCode)
        });
    }
}










using ELearning.Application.Common;
using ELearning.Application.DTOs.Cart;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using MediatR;

public class CartResponse
{
    public string GlobalCode { get; set; } = "";
    public decimal GlobalDiscount { get; set; }
    public List<CartItemResponse> Items { get; set; } = new();
}
public record GetCartListQuery : IRequest<Result<CartResponse>>;
public class GetCartListHandler : IRequestHandler<GetCartListQuery, Result<CartResponse>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _currentUserService;
    private readonly ICacheService _cacheService;
    private readonly ICouponService _couponService;
    private readonly ICartService _cartService;

    public GetCartListHandler(IUnitOfWork unitOfWork, IIdentityService currentUserService, ICacheService cacheService, ICouponService couponService, ICartService cartService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _cacheService = cacheService;
        _couponService = couponService;
        _cartService = cartService;
    }
    public async Task<Result<CartResponse>> Handle(GetCartListQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();
        var cacheKey = $"cart:{userId}";

        var cachedCart = await _cacheService.GetAsync<CartList>(cacheKey);
        var bestCoupon = await _couponService.GetBestActiveCouponAsync();

        if (cachedCart != null)
        {
            var cartResponse = await _cartService.CalculateCartAsync(cachedCart);
            return Result<CartResponse>.Success(new CartResponse
            {
                GlobalCode = bestCoupon?.code ?? string.Empty,
                GlobalDiscount = bestCoupon?.discountValue ?? 0,
                Items = cartResponse
            });
        }

        var cartList = await _unitOfWork.Repository<CartList>()
            .FirstOrDefaultAsync(c => c.UserId == userId, null, c => c.CartItems);

        var cart = cartList ?? new CartList { UserId = userId };

        var couponIds = cart.CartItems
            .Where(x => !string.IsNullOrWhiteSpace(x.CouponId))
            .Select(x => x.CouponId)
            .Distinct()
            .ToList();

        if (couponIds.Count > 0)
        {
            var coupons = await _unitOfWork.Repository<Coupon>()
                .GetAllAsync(c => couponIds.Contains(c.Id.ToString()), cancellationToken: cancellationToken);

            var couponMap = coupons.ToDictionary(x => x.Id.ToString(), x => x);

            foreach (var item in cart.CartItems)
            {
                if (!string.IsNullOrWhiteSpace(item.CouponId) &&
                    couponMap.TryGetValue(item.CouponId, out var cp))
                {
                    item.Coupon = cp;
                }
            }
        }

        var cartResponseFromDb = await _cartService.CalculateCartAsync(cart);
        await _cacheService.SetAsync(cacheKey, cart, TimeSpan.FromMinutes(30));

        return Result<CartResponse>.Success(new CartResponse
        {
            GlobalCode = bestCoupon?.code ?? string.Empty,
            GlobalDiscount = bestCoupon?.discountValue ?? 0,
            Items = cartResponseFromDb
        });
    }
}


using ELearning.Application.Common;
using ELearning.Application.DTOs.Cart;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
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

        var cart = await _unitOfWork.Repository<Cart>().GetAllAsync(c => c.UserId == userId, includes: c => c.CartItems!);

        var cartItems = cart.SelectMany(c => c.CartItems).ToList();

        var cartResponseFromDb = await _cartService.CalculateCartAsync(cartItems);

        var bestCoupon = await _couponService.GetGlobalCouponAsync();

        return Result<CartResponse>.Success(new CartResponse
        {
            GlobalCode = bestCoupon?.Code ?? string.Empty,
            GlobalDiscount = bestCoupon?.DiscountValue ?? 0,
            Items = cartResponseFromDb
        });
    }
}
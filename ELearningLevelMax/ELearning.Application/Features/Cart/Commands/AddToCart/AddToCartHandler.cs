
using ELearning.Application.Common;
using ELearning.Application.Common.DTOs;
using ELearning.Application.DTOs.Cart;
using ELearning.Application.Features.Carts.Commands.AddToCart;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;

namespace ELearning.Application.Features.Carts.Commands.AddToCart;


public record AddToCartCommand(Guid CourseId, string? CouponCode = null) : IRequest<Result<string>>;
public class AddToCartHandler : IRequestHandler<AddToCartCommand, Result<string>>
{
    public readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _currentUserService;
    private readonly ICartService _cartService;
    private readonly ICacheService _cacheService;

    public AddToCartHandler(IUnitOfWork unitOfWork, IIdentityService currentUserService, ICartService cartService, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _cartService = cartService;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(AddToCartCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();

        var cartList = await _unitOfWork.Repository<CartList>().FirstOrDefaultAsync(c => c.UserId == userId, includes: c => c.CartItems!);
        if (cartList == null)
        {
            cartList = new CartList { UserId = userId };
            _unitOfWork.Repository<CartList>().Add(cartList);
        }

        var existingItem = cartList.CartItems!.FirstOrDefault(ci => ci.CourseId == request.CourseId);
        if (existingItem != null)
        {
            return Result<string>.Failure("Course already in cart");
        }

        cartList.CartItems.Add(new CartItem
        {
            CourseId = request.CourseId,
        });

        await _unitOfWork.SaveChangesAsync();

        // Invalidate cache
        var cacheKey = $"cart:{userId}";
        await _cacheService.RemoveAsync(cacheKey);

        return Result<string>.Success("Course added to cart");
    }
}
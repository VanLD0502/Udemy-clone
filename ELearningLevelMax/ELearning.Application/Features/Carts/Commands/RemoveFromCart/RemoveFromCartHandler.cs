using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using MediatR;

namespace ELearning.Application.Features.Carts.Commands.RemoveFromCart;

public record RemoveFromCartCommand(long CartItemId) : IRequest<Result<string>>;

public class RemoveFromCartHandler : IRequestHandler<RemoveFromCartCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly ICacheService _cacheService;

    public RemoveFromCartHandler(IUnitOfWork unitOfWork, IIdentityService identityService, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(RemoveFromCartCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();

        var cartItem = await _unitOfWork.Repository<CartItem>().GetByIdAsync(request.CartItemId);
        if (cartItem == null)
            return Result<string>.Failure("Item not found");

        var cart = await _unitOfWork.Repository<Cart>().GetByIdAsync(cartItem.CartId);
        if (cart == null || cart.UserId != userId)
            return Result<string>.Failure("Unauthorized or cart not found");

        _unitOfWork.Repository<CartItem>().Delete(cartItem);
        var result = await _unitOfWork.SaveChangesAsync(cancellationToken);

        if (result > 0)
        {
            await _cacheService.RemoveAsync($"cart:{userId}");
            return Result<string>.Success("Item removed from cart");
        }

        return Result<string>.Failure("Failed to remove item");
    }
}


using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using MediatR;

namespace ELearning.Application.Features.Carts.Commands.ToggleSelection;

public record ToggleSelectionCommand(long CartItemId, bool IsSelected) : IRequest<Result<string>>;

public class ToggleSelectionHandler : IRequestHandler<ToggleSelectionCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly ICacheService _cacheService;

    public ToggleSelectionHandler(IUnitOfWork unitOfWork, IIdentityService identityService, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(ToggleSelectionCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();

        var cartItem = await _unitOfWork.Repository<CartItem>().GetByIdAsync(request.CartItemId);
        if (cartItem == null)
            return Result<string>.Failure("Item not found");

        var cart = await _unitOfWork.Repository<Cart>().GetByIdAsync(cartItem.CartId);
        if (cart == null || cart.UserId != userId)
            return Result<string>.Failure("Unauthorized");

        cartItem.IsSelected = request.IsSelected;
        _unitOfWork.Repository<CartItem>().Update(cartItem);

        var result = await _unitOfWork.SaveChangesAsync(cancellationToken);
        if (result > 0)
        {
            await _cacheService.RemoveAsync($"cart:{userId}");
            return Result<string>.Success("Selection updated");
        }

        return Result<string>.Failure("Failed to update selection");
    }
}


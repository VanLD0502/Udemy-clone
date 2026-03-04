
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Payment.Commands.ProceedToCheckout;

public record ProceedToCheckoutCommand() : IRequest<Result<string>>;
public class ProceedToCheckoutHandler : IRequestHandler<ProceedToCheckoutCommand, Result<string>>
{
    private readonly ICartService _cartService;

    private readonly IUnitOfWork _unitOfWork;

    private readonly IIdentityService _currentUserService;

    public ProceedToCheckoutHandler(ICartService cartService, IUnitOfWork unitOfWork, IIdentityService currentUserService)
    {
        _cartService = cartService;
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<Result<string>> Handle(ProceedToCheckoutCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();

        var cartList = await _unitOfWork.Repository<CartList>().FirstOrDefaultAsync(c => c.UserId == userId, includes: c => c.CartItems!);

        if (cartList == null || cartList.CartItems.Count == 0)
        {
            return Result<string>.Failure("Cart is empty");
        }

        return Result<string>.Success("Proceed to checkout successfully");
    }
}
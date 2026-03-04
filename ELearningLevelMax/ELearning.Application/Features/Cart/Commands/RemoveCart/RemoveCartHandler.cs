

using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
namespace ELearning.Application.Features.Carts.Commands.RemoveCart;

public record RemoveCartCommand(Guid CourseId) : IRequest<Result<string>>;

public class RemoveCartHandler : IRequestHandler<RemoveCartCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _currentUserService;

    public RemoveCartHandler(IUnitOfWork unitOfWork, IIdentityService currentUserService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<Result<string>> Handle(RemoveCartCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();
        var cart = await _unitOfWork.Repository<CartList>().FirstOrDefaultAsync(c => c.UserId == userId);
        if (cart == null)
        {
            return Result<string>.Failure("Cart not found.");
        }

        var cartItem = await _unitOfWork.Repository<CartItem>().FirstOrDefaultAsync(ci => ci.CartListId == cart.Id && ci.CourseId == request.CourseId);
        if (cartItem == null)
        {
            return Result<string>.Failure("Course not found in the cart.");
        }

        _unitOfWork.Repository<CartItem>().Remove(cartItem);
        await _unitOfWork.SaveChangesAsync();

        return Result<string>.Success("Course removed from cart successfully.");
    }
}
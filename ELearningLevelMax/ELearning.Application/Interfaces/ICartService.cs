using ELearning.Application.Common;
using ELearning.Application.Common.DTOs;
using ELearning.Application.DTOs.Cart;
using ELearning.Domain.Entities;

namespace ELearning.Application.Interfaces;

public interface ICartService
{
    public Task<List<CartItemResponse>> CalculateCartAsync(List<CartItem> cartItems);
    public Task<Result<string>> ValidateCartSelectedAsync(long UserId, long GlobalCouponId);
};
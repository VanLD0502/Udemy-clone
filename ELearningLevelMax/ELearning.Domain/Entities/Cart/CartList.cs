

using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class CartList : BaseEntity
{
    public string UserId { get; set; } = string.Empty;
    public List<CartItem> CartItems { get; set; } = new List<CartItem>();
}
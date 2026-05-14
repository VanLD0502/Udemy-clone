using ELearning.Domain.Common;

namespace ELearning.Domain.Entities.Cart;

public class Cart : BaseEntity
{
    public long? UserId { get; set; }
    public List<CartItem> CartItems { get; set; } = new List<CartItem>();
}


using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class Order : BaseEntity
{
    public long UserId { get; set; }
    public decimal BasePrice { get; set; } = 0;
    public decimal FinalPrice { get; set; } = 0;
    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    public string Provider { get; set; } = string.Empty;
    public string TransactionId { get; set; } = string.Empty;
    public OrderType Type { get; set; } = OrderType.Cart;
    public List<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}

public enum OrderType
{
    Cart,
    Direct
}

public enum OrderStatus
{
    Pending,
    Processing,
    Paid,
    Completed,
    Failed,
    Cancelled
}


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

    // Multi-currency reporting
    public string CurrencyCode { get; set; } = "USD"; // Loại tiền tệ người dùng chọn lúc checkout (VND, USD...)
    public string PaymentCurrencyCode { get; set; } = "USD"; // Loại tiền tệ thực tế thanh toán (VNPay -> VND, Stripe -> USD)
    public decimal ExchangeRateAtPayment { get; set; } = 1.0m; // Tỷ giá MarketRate tại thời điểm thanh toán (USD/VND)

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

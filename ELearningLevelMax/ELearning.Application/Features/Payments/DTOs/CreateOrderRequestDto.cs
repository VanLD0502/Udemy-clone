namespace ELearning.Application.Features.Payments.DTOs;

public class CreateOrderRequestDto
{
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReturnUrl { get; set; } = "";
    public string CancelUrl { get; set; } = "";
    public long UserId { get; set; }
}





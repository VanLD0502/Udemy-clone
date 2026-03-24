namespace ELearning.Application.DTOs.Pricing;

public class CurrencySelectDto
{
    public string Code { get; set; } = null!;   // "VND", "USD"
    public string Symbol { get; set; } = null!; // "₫", "$"
}
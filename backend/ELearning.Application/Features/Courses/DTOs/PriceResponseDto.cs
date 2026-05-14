namespace ELearning.Application.Features.Courses.DTOs;

public class PriceResponseDto
{
    public decimal Amount { get; set; }
    public string CurrencyCode { get; set; } = "VND";
    public string Symbol { get; set; } = "đ";
    public string FormattedPrice { get; set; } = string.Empty;
}




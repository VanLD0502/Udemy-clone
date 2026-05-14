namespace ELearning.Application.Features.Payments.DTOs;

public class PaymentMethodInfo
{
    public string ProviderKey { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? Icon { get; set; }
    public decimal OriginalAmount { get; set; }
    public string OriginalCurrency { get; set; } = string.Empty;
    public decimal ConvertedAmount { get; set; }
    public string ConvertedCurrency { get; set; } = string.Empty;
    public decimal ExchangeRate { get; set; }
    public string? Description { get; set; }
    public bool IsSupported { get; set; } = true;
    public string? Message { get; set; }
}

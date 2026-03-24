namespace ELearning.Application.DTOs.Pricing;

public class PricingContainerDto
{
    public List<CurrencySelectDto> Currencies { get; set; } = new();
    public Dictionary<string, List<TierDetailDto>> PricingData { get; set; } = new();
}
using ELearning.Application.Common.DTOs;
namespace ELearning.Application.Features.Courses.DTOs;

public class PricingContainerDto
{
    public List<CurrencySelectDto> Currencies { get; set; } = new();
    public Dictionary<string, List<TierDetailDto>> PricingData { get; set; } = new();
}





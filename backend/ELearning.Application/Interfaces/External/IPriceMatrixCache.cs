using ELearning.Application.Features.Courses.DTOs;

namespace ELearning.Application.Interfaces;

public interface IPriceMatrixCache
{
    decimal GetPrice(int tierId, string currencyCode);
    PriceResponseDto GetPriceResponse(int tierId, string currencyCode);
    PriceResponseDto GetPriceResponseFromAmount(decimal amount, string currencyCode);
    decimal GetNearestTierPrice(decimal amount, string currencyCode);
    Task ReloadCache();
}



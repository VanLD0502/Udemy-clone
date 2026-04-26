using ELearning.Application.Dtos.Common;

namespace ELearning.Application.Interfaces;

public interface IPriceMatrixCache
{
    decimal GetPrice(int tierId, string currencyCode);
    PriceResponseDto GetPriceResponse(int tierId, string currencyCode);
    PriceResponseDto GetPriceResponseFromAmount(decimal amount, string currencyCode);
    Task ReloadCache();
}
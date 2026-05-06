

using ELearning.Domain.Entities;

namespace ELearning.Application.Common.Helper;


public static class PriceCalculator
{
    public static decimal CalculateFinalPrice(decimal usdPrice, Currency config)
    {
        if (usdPrice == 0)
        {
            return 0;
        }
        decimal rawConvertedPrice = usdPrice * config.ExchangeRate;

        return config.RoundingType switch
        {
            RoundingType.SUFFIX_99 => Math.Floor(rawConvertedPrice) + 0.99m,

            RoundingType.SUFFIX_9000 => Math.Floor(rawConvertedPrice / 10000) * 10000 + 9000,

            RoundingType.SUFFIX_0000 => Math.Floor(rawConvertedPrice / 100) * 100,

            _ => rawConvertedPrice
        };
    }
}

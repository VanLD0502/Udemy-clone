using ELearning.Domain.Entities;

namespace ELearning.Application.Common.Extensions;

public static class RoundingExtensions
{
    public static decimal ApplyRounding(this decimal price, RoundingType type)
    {
        if (price == 0) return 0;
        return type switch
        {
            RoundingType.SUFFIX_99 => Math.Floor(price) + 0.99m,

            RoundingType.SUFFIX_9000 => price < 10000
                ? Math.Floor(price / 1000m) * 1000m
                : (Math.Floor(price / 10000m) * 10000m) - 1000m,

            RoundingType.SUFFIX_0000 => Math.Floor(price / 1000m) * 1000m,

            _ => Math.Floor(price) // Default cứ làm tròn xuống
        };
    }

    public static long CalculateStripeAmount(decimal amount, string currency)
    {
        currency = currency.ToUpper();

        // Nhóm 1: Không có số thập phân (Zero-decimal)
        var zeroDecimal = new[] { "VND", "JPY", "KRW", "CLP", "LAK" };
        if (zeroDecimal.Contains(currency))
        {
            return (long)Math.Round(amount);
        }

        // Nhóm 2: Có 3 số thập phân (đặc biệt)
        var threeDecimal = new[] { "BHD", "KWD", "OMR", "TND" };
        if (threeDecimal.Contains(currency))
        {
            return (long)Math.Round(amount * 1000);
        }

        // Nhóm 3: Mặc định là 2 số thập phân (USD, EUR, SGD...)
        return (long)Math.Round(amount * 100);
    }
}

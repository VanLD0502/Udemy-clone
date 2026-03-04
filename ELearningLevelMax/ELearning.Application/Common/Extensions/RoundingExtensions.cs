using ELearning.Models.Entities;

namespace ELearning.Application.Common.Extensions;

public static class RoundingExtensions
{
    public static decimal ApplyRounding(this decimal price, RoundingType type)
    {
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
}


using ELearning.Application.Common.Extensions;
using ELearning.Application.Interfaces;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
namespace ELearning.Infrastructure.Services;

public class PriceMatrixCache : IPriceMatrixCache
{
    // Dictionary<TierId, Dictionary<CurrencyCode, Price>>
    private Dictionary<int, Dictionary<string, decimal>> _matrix = new();
    private readonly IServiceScopeFactory _scopeFactory;

    public PriceMatrixCache(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
    }

    public decimal GetPrice(int tierId, string currencyCode)
    {
        if (_matrix.TryGetValue(tierId, out var currencyPrices))
        {
            if (currencyPrices.TryGetValue(currencyCode, out var price))
                return price;
        }
        return 0; // Hoặc ném Exception nếu không tìm thấy cấu hình giá
    }

    public async Task ReloadCache()
    {
        using var scope = _scopeFactory.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        // Load toàn bộ dữ liệu lên RAM một lần duy nhất
        var priceTiers = await context.PriceTiers.AsNoTracking().ToListAsync();
        var currencies = await context.Currencies.AsNoTracking().ToListAsync();

        // Dùng LINQ để tạo Matrix cực nhanh
        _matrix = priceTiers.ToDictionary(
            tier => tier.Id,
            tier => currencies.ToDictionary(
                curr => curr.Code,
                curr => RoundingExtensions.ApplyRounding(tier.Price * curr.ExchangeRate, curr.RoundingType)
            )
        );
    }
}
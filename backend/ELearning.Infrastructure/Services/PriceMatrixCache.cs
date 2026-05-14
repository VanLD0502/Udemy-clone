using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common.Extensions;
using ELearning.Application.Interfaces;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using System.Globalization;

namespace ELearning.Infrastructure.Services;

public class PriceMatrixCache : IPriceMatrixCache
{
    // Dictionary<TierId, Dictionary<CurrencyCode, Price>>
    private Dictionary<int, Dictionary<string, decimal>> _matrix = new();
    private Dictionary<string, string> _currencySymbols = new(StringComparer.OrdinalIgnoreCase);
    private bool _isLoaded = false;
    private readonly object _lock = new();

    private readonly IServiceScopeFactory _scopeFactory;

    public PriceMatrixCache(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
    }

    private void EnsureLoaded()
    {
        if (_isLoaded) return;
        lock (_lock)
        {
            if (_isLoaded) return;
            // Thực hiện nạp đồng bộ (Sync) vì các hàm truy vấn đang là đồng bộ
            ReloadCache().GetAwaiter().GetResult();
        }
    }

    public decimal GetPrice(int tierId, string currencyCode)
    {
        EnsureLoaded();
        if (_matrix.TryGetValue(tierId, out var currencyPrices))
        {
            if (currencyPrices.TryGetValue(currencyCode, out var price))
                return price;
        }
        return 0;
    }

    public PriceResponseDto GetPriceResponse(int tierId, string currencyCode)
    {
        var amount = GetPrice(tierId, currencyCode);
        return GetPriceResponseFromAmount(amount, currencyCode);
    }

    public decimal GetNearestTierPrice(decimal amount, string currencyCode)
    {
        EnsureLoaded();

        // Tìm tất cả các giá của các Tier trong currencyCode hiện tại
        var pricesInCurrency = _matrix.Values
            .Select(v => v.TryGetValue(currencyCode, out var p) ? p : 0)
            .Where(p => p > 0)
            .OrderByDescending(p => p)
            .ToList();

        if (!pricesInCurrency.Any()) return amount;

        // Tìm giá cao nhất mà <= amount (Nearest Lower Tier)
        var nearestLower = pricesInCurrency.FirstOrDefault(p => p <= amount);

        // Nếu không có cái nào <= amount (amount quá nhỏ), lấy cái nhỏ nhất có thể
        if (nearestLower == 0 && pricesInCurrency.Any())
            return pricesInCurrency.Last();

        return nearestLower;
    }

    public PriceResponseDto GetPriceResponseFromAmount(decimal amount, string currencyCode)
    {
        EnsureLoaded();
        _currencySymbols.TryGetValue(currencyCode, out var symbol);
        return new PriceResponseDto
        {
            Amount = amount,
            CurrencyCode = currencyCode,
            Symbol = symbol ?? string.Empty,
            FormattedPrice = FormatPrice(amount, currencyCode, symbol ?? string.Empty)
        };
    }

    private string FormatPrice(decimal amount, string currencyCode, string symbol)
    {
        if (amount == 0) return "Free";

        var culture = currencyCode.ToUpper() switch
        {
            "VND" => new CultureInfo("vi-VN"),
            "USD" => new CultureInfo("en-US"),
            "JPY" => new CultureInfo("ja-JP"),
            "EUR" => new CultureInfo("fr-FR"),
            _ => CultureInfo.InvariantCulture
        };

        // Custom formatting logic based on currency
        if (currencyCode.ToUpper() == "VND")
        {
            return string.Format(culture, "{0:N0} {1}", amount, symbol).Trim();
        }

        // Nếu là số nguyên thì không hiện .00 kể cả USD
        if (amount % 1 == 0)
        {
            return string.Format(culture, "{0}{1:N0}", symbol, amount).Trim();
        }

        return string.Format(culture, "{0}{1:N2}", symbol, amount).Trim();
    }

    public async Task ReloadCache()
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            // Load toàn bộ dữ liệu lên RAM một lần duy nhất
            var priceTiers = await context.PriceTiers.AsNoTracking().ToListAsync();
            var currencies = await context.Currencies.AsNoTracking().ToListAsync();

            if (!priceTiers.Any() || !currencies.Any())
            {
                Console.WriteLine($"[PriceMatrixCache] WARNING: Database is empty! Tiers: {priceTiers.Count}, Currencies: {currencies.Count}");
                return;
            }

            // Load symbols
            _currencySymbols = currencies.ToDictionary(c => c.Code, c => c.Symbol, StringComparer.OrdinalIgnoreCase);

            // Dùng LINQ để tạo Matrix cực nhanh
            _matrix = priceTiers.ToDictionary(
                tier => tier.Id,
                tier => currencies.ToDictionary(
                    curr => curr.Code,
                    curr => RoundingExtensions.ApplyRounding(tier.Price * curr.ExchangeRate, curr.RoundingType),
                    StringComparer.OrdinalIgnoreCase
                )
            );

            _isLoaded = true;
            Console.WriteLine($"[PriceMatrixCache] SUCCESS: Loaded {_matrix.Count} tiers and {_currencySymbols.Count} currencies.");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[PriceMatrixCache] ERROR: Failed to load price matrix. {ex.Message}");
        }
    }
}



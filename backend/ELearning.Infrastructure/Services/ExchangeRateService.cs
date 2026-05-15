using ELearning.Application.Interfaces;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using System.Net.Http.Json;

namespace ELearning.Infrastructure.Services;

public class ExchangeRateService : IExchangeRateService
{
    private readonly AppDbContext _context;
    private readonly IMemoryCache _cache;
    private readonly HttpClient _httpClient;
    private readonly ILogger<ExchangeRateService> _logger;
    private const string CacheKey = "MarketExchangeRates";
    private const string ApiUrl = "https://open.er-api.com/v6/latest/USD";

    public ExchangeRateService(
        AppDbContext context,
        IMemoryCache cache,
        HttpClient httpClient,
        ILogger<ExchangeRateService> logger)
    {
        _context = context;
        _cache = cache;
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task<decimal> GetMarketRateAsync(string currencyCode)
    {
        var rates = await GetAllMarketRatesAsync();
        if (rates.TryGetValue(currencyCode.ToUpper(), out var rate))
        {
            return rate;
        }

        _logger.LogWarning("Currency code {CurrencyCode} not found in market rates. Falling back to 1.0", currencyCode);
        return 1.0m;
    }

    public async Task<Dictionary<string, decimal>> GetAllMarketRatesAsync()
    {
        if (!_cache.TryGetValue(CacheKey, out Dictionary<string, decimal>? rates) || rates == null)
        {
            // Nếu cache trống, lấy từ DB
            var currencies = await _context.Currencies.AsNoTracking().ToListAsync();
            rates = currencies.ToDictionary(c => c.Code.ToUpper(), c => c.MarketRate);

            // Lưu vào cache trong 1 giờ (để DB ko bị hit quá nhiều nếu API chưa update)
            _cache.Set(CacheKey, rates, TimeSpan.FromHours(1));
        }

        return rates;
    }

    public async Task UpdateMarketRatesFromApiAsync()
    {
        try
        {
            _logger.LogInformation("Updating market exchange rates from API...");
            var response = await _httpClient.GetFromJsonAsync<ExchangeRateApiResponse>(ApiUrl);

            if (response != null && response.Rates != null)
            {
                var dbCurrencies = await _context.Currencies.ToListAsync();
                bool hasChanges = false;

                foreach (var currency in dbCurrencies)
                {
                    if (response.Rates.TryGetValue(currency.Code.ToUpper(), out var newRate))
                    {
                        currency.MarketRate = (decimal)newRate;
                        currency.LastUpdated = DateTime.UtcNow;
                        hasChanges = true;
                    }
                }

                if (hasChanges)
                {
                    await _context.SaveChangesAsync();
                    
                    // Cập nhật Cache ngay lập tức
                    var newCacheRates = dbCurrencies.ToDictionary(c => c.Code.ToUpper(), c => c.MarketRate);
                    _cache.Set(CacheKey, newCacheRates, TimeSpan.FromHours(24));
                    
                    _logger.LogInformation("Market exchange rates updated successfully.");
                }
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to update market exchange rates from API.");
            throw;
        }
    }

    private class ExchangeRateApiResponse
    {
        public string Result { get; set; } = string.Empty;
        public Dictionary<string, double> Rates { get; set; } = new();
    }
}

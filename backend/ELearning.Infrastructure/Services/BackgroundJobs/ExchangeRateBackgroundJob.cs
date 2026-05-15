using ELearning.Application.Interfaces;
using Microsoft.Extensions.Logging;

namespace ELearning.Infrastructure.Services.BackgroundJobs;

public class ExchangeRateBackgroundJob
{
    private readonly IExchangeRateService _exchangeRateService;
    private readonly ILogger<ExchangeRateBackgroundJob> _logger;

    public ExchangeRateBackgroundJob(IExchangeRateService exchangeRateService, ILogger<ExchangeRateBackgroundJob> logger)
    {
        _exchangeRateService = exchangeRateService;
        _logger = logger;
    }

    public async Task SyncMarketRatesAsync()
    {
        try
        {
            _logger.LogInformation("Starting daily exchange rate synchronization...");
            await _exchangeRateService.UpdateMarketRatesFromApiAsync();
            _logger.LogInformation("Exchange rate synchronization completed successfully.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred during exchange rate synchronization.");
        }
    }
}

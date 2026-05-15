using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.ExchangeRates.Queries.GetLatestRates;

public record GetLatestRatesQuery() : IRequest<Result<Dictionary<string, decimal>>>;

public class GetLatestRatesHandler : IRequestHandler<GetLatestRatesQuery, Result<Dictionary<string, decimal>>>
{
    private readonly IExchangeRateService _exchangeRateService;

    public GetLatestRatesHandler(IExchangeRateService exchangeRateService)
    {
        _exchangeRateService = exchangeRateService;
    }

    public async Task<Result<Dictionary<string, decimal>>> Handle(GetLatestRatesQuery request, CancellationToken cancellationToken)
    {
        var rates = await _exchangeRateService.GetAllMarketRatesAsync();
        return Result<Dictionary<string, decimal>>.Success(rates);
    }
}

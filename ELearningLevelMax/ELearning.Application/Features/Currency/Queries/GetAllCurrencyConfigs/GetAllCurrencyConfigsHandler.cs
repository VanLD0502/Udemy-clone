using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Models.Entities;
using MediatR;

namespace ELearning.Application.Features.Currency.Queries.GetAllCurrencyConfigs;

public record GetAllCurrencyConfigsQuery : IRequest<Result<List<CurrencyConfig>>>;
public class GetAllCurrencyConfigsHandler : IRequestHandler<GetAllCurrencyConfigsQuery, Result<List<CurrencyConfig>>>
{
    private readonly IUnitOfWork _unitOfWork;
    public GetAllCurrencyConfigsHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<List<CurrencyConfig>>> Handle(GetAllCurrencyConfigsQuery request, CancellationToken cancellationToken)
    {
        var currencyConfigs = await _unitOfWork.Repository<CurrencyConfig>()
            .GetAllAsync(cancellationToken: cancellationToken);
        return Result<List<CurrencyConfig>>.Success(currencyConfigs);
    }
}

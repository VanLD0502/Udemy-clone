using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Models.Entities;
using MediatR;

namespace ELearning.Application.Features.Currencies.Queries.GetAllCurrencyConfigs;

public record GetAllCurrencyConfigsQuery : IRequest<Result<List<Models.Entities.Currency>>>;
public class GetAllCurrencyConfigsHandler : IRequestHandler<GetAllCurrencyConfigsQuery, Result<List<Models.Entities.Currency>>>
{
    private readonly IUnitOfWork _unitOfWork;
    public GetAllCurrencyConfigsHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<List<Models.Entities.Currency>>> Handle(GetAllCurrencyConfigsQuery request, CancellationToken cancellationToken)
    {
        var currencyConfigs = await _unitOfWork.Repository<Models.Entities.Currency>()
            .GetAllAsync(cancellationToken: cancellationToken);
        return Result<List<Models.Entities.Currency>>.Success(currencyConfigs);
    }
}

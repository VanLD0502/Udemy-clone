using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Currencies.Queries.GetAllCurrencyConfigs;

public record GetAllCurrencyConfigsQuery : IRequest<Result<List<Currency>>>;
public class GetAllCurrencyConfigsHandler : IRequestHandler<GetAllCurrencyConfigsQuery, Result<List<Currency>>>
{
    private readonly IUnitOfWork _unitOfWork;
    public GetAllCurrencyConfigsHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<List<Currency>>> Handle(GetAllCurrencyConfigsQuery request, CancellationToken cancellationToken)
    {
        var currencyConfigs = await _unitOfWork.Repository<Currency>()
            .GetAllAsync(cancellationToken: cancellationToken);
        return Result<List<Currency>>.Success(currencyConfigs);
    }
}




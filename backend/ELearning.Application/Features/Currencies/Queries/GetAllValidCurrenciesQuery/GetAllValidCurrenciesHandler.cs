using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
namespace ELearning.Application.Features.Currencies.Queries.GetAllValidCurrenciesQuery;

public class GetAllValidCurrenciesHandler : IRequestHandler<GetAllValidCurrenciesQuery, List<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    public GetAllValidCurrenciesHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<List<string>> Handle(GetAllValidCurrenciesQuery request, CancellationToken cancellationToken)
    {
        var existingCurrencies = (await _unitOfWork.Repository<Currency>()
            .GetAllAsync(null, null, cancellationToken))
            .Select(c => c.Code)
            .ToHashSet();

        var cultures = System.Globalization.CultureInfo
            .GetCultures(System.Globalization.CultureTypes.SpecificCultures);

        var allCurrencies = cultures
            .Select(c => new System.Globalization.RegionInfo(c.LCID).ISOCurrencySymbol)
            .Distinct();

        var result = allCurrencies
            .Where(c => !existingCurrencies.Contains(c))
            .OrderBy(c => c)
            .ToList();

        return result;
    }
}



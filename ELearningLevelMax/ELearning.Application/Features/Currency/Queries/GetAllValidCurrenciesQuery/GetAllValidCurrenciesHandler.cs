using ELearning.Application.IRepositories;
using ELearning.Models.Entities;
using ELearning.Models.Entities.Courses;
using MediatR;
using Microsoft.VisualBasic;

namespace ELearning.Application.Features.Currency.Queries.GetAllValidCurrenciesQuery;

public class GetAllValidCurrenciesHandler : IRequestHandler<GetAllValidCurrenciesQuery, List<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    public GetAllValidCurrenciesHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<List<string>> Handle(GetAllValidCurrenciesQuery request, CancellationToken cancellationToken)
    {
        var existingCurrencies = (await _unitOfWork.Repository<CurrencyConfig>()
            .GetAllAsync(null, null, cancellationToken))
            .Select(c => c.Currency)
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
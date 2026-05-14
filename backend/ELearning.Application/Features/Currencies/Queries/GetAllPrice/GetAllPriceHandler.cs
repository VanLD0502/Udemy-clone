using ELearning.Application.Common.DTOs;
using ELearning.Application.Features.Courses.DTOs;


using ELearning.Application.Common;
using ELearning.Application.Common.Helper;

namespace ELearning.Application.Features.Currencies.Queries.GetAllPrice;

using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;



public record GetAllPricesQuery : IRequest<Result<PricingContainerDto>>;

public class GetAllPricesHandler : IRequestHandler<GetAllPricesQuery, Result<PricingContainerDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetAllPricesHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<PricingContainerDto>> Handle(GetAllPricesQuery request, CancellationToken cancellationToken)
    {
        var currencies = await _unitOfWork.Repository<Currency>().GetAllAsync();
        var priceTiers = await _unitOfWork.Repository<PriceTier>().GetAllAsync(orderBy: q => q.OrderBy(x => x.Price));

        var response = new PricingContainerDto
        {
            Currencies = currencies.Select(c => new CurrencySelectDto
            {
                Code = c.Code,
                Symbol = c.Symbol
            }).ToList(),

            PricingData = currencies.ToDictionary(
                config => config.Code,
                config => priceTiers.Select(tier =>
                {
                    var roundedPrice = PriceCalculator.CalculateFinalPrice(tier.Price, config);
                    return new TierDetailDto
                    {
                        TierId = tier.Id,
                        Price = roundedPrice,
                    };
                }).ToList()
            )
        };

        return Result<PricingContainerDto>.Success(response);
    }
}









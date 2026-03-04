using ELearning.Application.Common;
using ELearning.Application.DTOs.Currency;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using ELearning.Models.Entities.Courses;
using Mapster;
using MapsterMapper;
using MediatR;

namespace ELearning.Application.Features.Currency.Queries.GetPriceTiersQuery;

public class GetPriceTiersHandler : IRequestHandler<GetPriceTiersQuery, Result<List<PriceTierDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public GetPriceTiersHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<Result<List<PriceTierDto>>> Handle(GetPriceTiersQuery request, CancellationToken cancellationToken)
    {
        var priceTiers = await _unitOfWork.Repository<PriceTier>()
            .GetAllAsync(null, orderBy: q => q.OrderBy(pt => pt.Price), cancellationToken: cancellationToken);

        var priceTierDtos = priceTiers
            .Select((pt, i) =>
            {
                var dto = pt.Adapt<PriceTierDto>();
                dto.Order = i + 1;
                return dto;
            })
            .ToList();

        return Result<List<PriceTierDto>>.Success(priceTierDtos);
    }
}



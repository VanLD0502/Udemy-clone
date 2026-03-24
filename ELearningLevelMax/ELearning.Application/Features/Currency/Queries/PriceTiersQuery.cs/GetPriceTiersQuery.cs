using ELearning.Application.Common;
using ELearning.Application.DTOs.Pricing;
using MediatR;

namespace ELearning.Application.Features.Currencies.Queries.GetPriceTiersQuery;

public record GetPriceTiersQuery : IRequest<Result<List<PriceTierDto>>>;
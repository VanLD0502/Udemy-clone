using ELearning.Application.Common;
using ELearning.Application.DTOs.Currency;
using MediatR;

namespace ELearning.Application.Features.Currency.Queries.GetPriceTiersQuery;

public record GetPriceTiersQuery : IRequest<Result<List<PriceTierDto>>>;
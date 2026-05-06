using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;

using MediatR;

namespace ELearning.Application.Features.Currencies.Queries.PriceTiers;

public record GetPriceTiersQuery : IRequest<Result<List<PriceTierDto>>>;







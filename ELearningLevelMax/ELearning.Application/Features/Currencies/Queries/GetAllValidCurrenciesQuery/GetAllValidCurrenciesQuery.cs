
using MediatR;
namespace ELearning.Application.Features.Currencies.Queries.GetAllValidCurrenciesQuery;

public record GetAllValidCurrenciesQuery : IRequest<List<string>>;




using MediatR;
namespace ELearning.Application.Features.Currency.Queries.GetAllValidCurrenciesQuery;

public record GetAllValidCurrenciesQuery : IRequest<List<string>>;
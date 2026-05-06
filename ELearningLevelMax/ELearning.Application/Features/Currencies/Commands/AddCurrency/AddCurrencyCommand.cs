using ELearning.Application.Common;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Currencies.Commands.AddCurrency;

public record AddCurrencyCommand(string Currency, decimal ExchangeRate, RoundingType RoundingType) : IRequest<Result<string>>;



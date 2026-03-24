using ELearning.Application.Common;
using ELearning.Models.Entities;
using ELearning.Models.Entities.Courses;
using MediatR;

namespace ELearning.Application.Features.Currencies.Commands.AddCurrency;

public record AddCurrencyCommand(string Currency, decimal ExchangeRate, RoundingType RoundingType) : IRequest<Result<string>>;
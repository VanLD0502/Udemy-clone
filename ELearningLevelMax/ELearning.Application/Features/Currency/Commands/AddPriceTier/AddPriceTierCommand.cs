using ELearning.Application.Common;
using MediatR;

namespace ELearning.Application.Features.Currency.Commands.AddPriceTier;

public record AddPriceTierCommand(decimal Price) : IRequest<Result<string>>;
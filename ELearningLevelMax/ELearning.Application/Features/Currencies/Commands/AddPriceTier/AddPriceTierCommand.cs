using ELearning.Application.Common;
using MediatR;

namespace ELearning.Application.Features.Currencies.Commands.AddPriceTier;

public record AddPriceTierCommand(decimal Price) : IRequest<Result<string>>;



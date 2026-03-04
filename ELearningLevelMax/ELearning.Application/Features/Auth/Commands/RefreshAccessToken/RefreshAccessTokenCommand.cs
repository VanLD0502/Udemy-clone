using MediatR;

namespace ELearning.Application.Features.Auth.Commands.RefreshAccessToken;

public sealed record RefreshAccessTokenCommand(string RefreshToken) : IRequest<string>;
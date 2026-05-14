using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.Login;

public sealed record LoginCommand(string Username, string Password, string IpAddress, string UserAgent) : IRequest<Result<AuthTokenResult>>;

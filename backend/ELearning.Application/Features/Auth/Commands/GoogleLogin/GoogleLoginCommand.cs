using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.GoogleLogin;

public sealed record GoogleLoginCommand(string IdToken, string IpAddress, string UserAgent) : IRequest<Result<AuthTokenResult>>;

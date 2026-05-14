using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.RefreshAccessToken;

public sealed class RefreshAccessTokenCommandHandler : IRequestHandler<RefreshAccessTokenCommand, Result<AuthTokenResult>>
{
    private readonly IAuthService _authService;

    public RefreshAccessTokenCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public Task<Result<AuthTokenResult>> Handle(RefreshAccessTokenCommand request, CancellationToken cancellationToken)
    {
        return _authService.RefreshAccessTokenAsync(request.RefreshToken, request.IpAddress, request.UserAgent, cancellationToken);
    }
}

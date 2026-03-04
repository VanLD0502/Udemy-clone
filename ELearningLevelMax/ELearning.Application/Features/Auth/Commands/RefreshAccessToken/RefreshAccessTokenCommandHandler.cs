using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.RefreshAccessToken;

public sealed class RefreshAccessTokenCommandHandler : IRequestHandler<RefreshAccessTokenCommand, string>
{
    private readonly IAuthService _authService;

    public RefreshAccessTokenCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public Task<string> Handle(RefreshAccessTokenCommand request, CancellationToken cancellationToken)
        => _authService.RefreshAccessTokenAsync(request.RefreshToken, cancellationToken);
}
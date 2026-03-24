using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.RefreshAccessToken;

public sealed class RefreshAccessTokenCommandHandler : IRequestHandler<RefreshAccessTokenCommand, Result<string>>
{
    private readonly IAuthService _authService;

    public RefreshAccessTokenCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public Task<Result<string>> Handle(RefreshAccessTokenCommand request, CancellationToken cancellationToken)
    {
        return _authService.RefreshAccessTokenAsync(request.RefreshToken, cancellationToken);
    }
}
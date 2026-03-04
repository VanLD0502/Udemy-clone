using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.GoogleLogin;

public sealed class GoogleLoginCommandHandler : IRequestHandler<GoogleLoginCommand, AuthTokenResult>
{
    private readonly IAuthService _authService;

    public GoogleLoginCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public Task<AuthTokenResult> Handle(GoogleLoginCommand request, CancellationToken cancellationToken)
        => _authService.GoogleLoginAsync(request.IdToken, cancellationToken);
}
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.Login;

public sealed class LoginCommandHandler : IRequestHandler<LoginCommand, AuthTokenResult>
{
    private readonly IAuthService _authService;

    public LoginCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public Task<AuthTokenResult> Handle(LoginCommand request, CancellationToken cancellationToken)
        => _authService.LoginAsync(request.Username, request.Password, cancellationToken);
}
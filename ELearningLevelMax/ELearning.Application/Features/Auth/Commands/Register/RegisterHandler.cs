

using ELearning.Application.Features.Auth.Commands.Register;
using ELearning.Application.Interfaces;
using MediatR;

public class RegisterHandler : IRequestHandler<RegisterCommand, RegisterResult>
{
    private readonly IAuthService _authService;

    public RegisterHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public async Task<RegisterResult> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var result = await _authService.RegisterAsync(
            username: request.Username,
            email: request.Email,
            firstName: request.FirstName,
            lastName: request.LastName,
            password: request.Password,
            cancellationToken);

        return result;
    }
}
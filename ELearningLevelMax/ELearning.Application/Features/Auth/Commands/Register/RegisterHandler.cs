

using ELearning.Application.Common;
using ELearning.Application.Features.Auth.Commands.Register;
using ELearning.Application.Interfaces;
using MediatR;

public class RegisterHandler : IRequestHandler<RegisterCommand, Result<string>>
{
    private readonly IAuthService _authService;

    public RegisterHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public async Task<Result<string>> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var result = await _authService.RegisterAsync(
                        username: request.Username,
                        email: request.Email,
                        firstName: request.FirstName,
                        lastName: request.LastName,
                        password: request.Password,
                        cancellationToken);

            if (result.Succeeded)
            {
                return Result<string>.Success("Đăng ký thành công");
            }

            string allErrors = string.Join(", ", result.Errors.Select(x => x.Description));
            return Result<string>.Failure(allErrors ?? "Đăng ký thất bại", StatusCode.BadRequest);
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"Đăng ký thất bại", StatusCode.InternalServerError);
        }

    }
}
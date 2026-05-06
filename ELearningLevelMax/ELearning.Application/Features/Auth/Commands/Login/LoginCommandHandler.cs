using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Auth.Commands.Login;

public sealed class LoginCommandHandler : IRequestHandler<LoginCommand, Result<AuthTokenResult>>
{
    private readonly IAuthService _authService;

    public LoginCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public async Task<Result<AuthTokenResult>> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var result = await _authService.LoginAsync(request.Username, request.Password, cancellationToken);
            if (!result.IsSuccess)
            {
                return Result<AuthTokenResult>.Failure(result.Message, (StatusCode)result.Status);
            }

            var authResult = await _authService.IssueTokensAsync(result.Data!, request.IpAddress, request.UserAgent, cancellationToken);

            return Result<AuthTokenResult>.Success(authResult);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Login error: {ex.Message}");
            return Result<AuthTokenResult>.Failure("Đã xảy ra lỗi trong quá trình đăng nhập", StatusCode.InternalServerError);
        }
    }
}

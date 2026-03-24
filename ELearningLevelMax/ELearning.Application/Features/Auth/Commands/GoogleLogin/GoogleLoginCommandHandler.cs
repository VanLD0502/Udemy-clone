using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.GoogleLogin;

public sealed class GoogleLoginCommandHandler : IRequestHandler<GoogleLoginCommand, Result<AuthTokenResult>>
{
    private readonly IAuthService _authService;

    public GoogleLoginCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public async Task<Result<AuthTokenResult>> Handle(GoogleLoginCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var result = await _authService.GoogleLoginAsync(request.IdToken, cancellationToken);

            return result;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Google login error: {ex.Message}");
            throw new Exception("Đã xảy ra lỗi trong quá trình đăng nhập với Google");
        }
    }
}
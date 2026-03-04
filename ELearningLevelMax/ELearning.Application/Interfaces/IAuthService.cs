namespace ELearning.Application.Interfaces;

public interface IAuthService
{
    Task<AuthTokenResult> LoginAsync(string username, string password, CancellationToken cancellationToken);
    Task<RegisterResult> RegisterAsync(string username, string email, string firstName, string lastName, string password, CancellationToken cancellationToken);
    Task<AuthTokenResult> GoogleLoginAsync(string idToken, CancellationToken cancellationToken);
    Task LogoutAsync(string refreshToken, CancellationToken cancellationToken);
    Task<string> RefreshAccessTokenAsync(string refreshToken, CancellationToken cancellationToken);
}

public sealed record AuthTokenResult(
    string AccessToken,
    string RefreshToken,
    DateTime RefreshTokenExpiresAt
);

public sealed record RegisterResult(
    string Message,
    string UserName
);
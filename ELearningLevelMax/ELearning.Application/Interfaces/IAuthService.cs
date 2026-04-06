using ELearning.Application.Common;
using ELearning.Domain.Entities;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Interfaces;

public interface IAuthService
{
    Task<Result<AppUser>> LoginAsync(string username, string password, CancellationToken cancellationToken);
    Task<IdentityResult> RegisterAsync(string email, string fullName, string password, string countryCode, string currencyCode, CancellationToken cancellationToken);
    Task<Result<AuthTokenResult>> GoogleLoginAsync(string idToken, CancellationToken cancellationToken);
    Task LogoutAsync(string refreshToken, CancellationToken cancellationToken);
    Task<Result<string>> RefreshAccessTokenAsync(string refreshToken, CancellationToken cancellationToken);
    Task<AuthTokenResult> IssueTokensAsync(AppUser user, CancellationToken cancellationToken);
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
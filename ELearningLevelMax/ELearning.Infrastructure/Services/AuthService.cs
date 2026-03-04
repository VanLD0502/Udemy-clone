using System.Security.Claims;
using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace ELearning.Infrastructure.Services;

public sealed class AuthService : IAuthService
{
    private readonly UserManager<AppUser> _userManager;
    private readonly AppDbContext _dbContext;
    private readonly IJwtService _jwtService;
    private readonly IConfiguration _configuration;

    public AuthService(
        UserManager<AppUser> userManager,
        AppDbContext dbContext,
        IJwtService jwtService,
        IConfiguration configuration)
    {
        _userManager = userManager;
        _dbContext = dbContext;
        _jwtService = jwtService;
        _configuration = configuration;
    }

    public async Task<AuthTokenResult> LoginAsync(string username, string password, CancellationToken cancellationToken)
    {
        Console.WriteLine($"Attempting login for user: {username}");
        var user = await _userManager.FindByNameAsync(username);
        if (user is null || !await _userManager.CheckPasswordAsync(user, password))
            throw new UnauthorizedAccessException("Tên tài khoản hoặc mật khẩu không đúng");

        return await IssueTokensAsync(user, cancellationToken);
    }

    public async Task<RegisterResult> RegisterAsync(
        string username,
        string email,
        string firstName,
        string lastName,
        string password,
        CancellationToken cancellationToken)
    {
        var isExists = await _userManager.Users.AnyAsync(
            x => x.UserName == username || x.Email == email,
            cancellationToken);

        if (isExists)
            throw new InvalidOperationException("Tên tài khoản đã tồn tại hoặc email đã được sử dụng");

        var user = new AppUser
        {
            UserName = username,
            Email = email,
            FirstName = firstName,
            LastName = lastName
        };

        var result = await _userManager.CreateAsync(user, password);
        if (!result.Succeeded)
            throw new InvalidOperationException(string.Join("; ", result.Errors.Select(e => e.Description)));

        return new RegisterResult("Đăng ký thành công", user.UserName ?? username);
    }

    public async Task<AuthTokenResult> GoogleLoginAsync(string idToken, CancellationToken cancellationToken)
    {
        var clientId = _configuration["GoogleAuth:ClientId"];
        var payload = await GoogleJsonWebSignature.ValidateAsync(
            idToken,
            new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = string.IsNullOrWhiteSpace(clientId) ? null : new[] { clientId }
            });

        if (payload is null || string.IsNullOrWhiteSpace(payload.Email))
            throw new UnauthorizedAccessException("Invalid Google token");

        var user = await _userManager.FindByEmailAsync(payload.Email);
        if (user is null)
        {
            user = new AppUser
            {
                UserName = payload.Email,
                Email = payload.Email,
                FirstName = payload.GivenName,
                LastName = payload.FamilyName
            };

            var createResult = await _userManager.CreateAsync(user);
            if (!createResult.Succeeded)
                throw new InvalidOperationException(string.Join("; ", createResult.Errors.Select(e => e.Description)));
        }

        return await IssueTokensAsync(user, cancellationToken);
    }

    public async Task LogoutAsync(string refreshToken, CancellationToken cancellationToken)
    {
        var token = await _dbContext.AuthTokens
            .FirstOrDefaultAsync(x => x.Token == refreshToken, cancellationToken);

        if (token is null) return;

        _dbContext.AuthTokens.Remove(token);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<string> RefreshAccessTokenAsync(string refreshToken, CancellationToken cancellationToken)
    {
        var token = await _dbContext.AuthTokens
            .FirstOrDefaultAsync(x => x.Token == refreshToken, cancellationToken);

        if (token is null || token.ExpiresAt <= DateTime.UtcNow)
            throw new UnauthorizedAccessException("Refresh token không hợp lệ hoặc đã hết hạn");

        var user = await _userManager.FindByIdAsync(token.UserId.ToString());
        if (user is null)
            throw new UnauthorizedAccessException("Người dùng không tồn tại");

        return _jwtService.CreateAccessToken(BuildClaims(user));
    }

    private async Task<AuthTokenResult> IssueTokensAsync(AppUser user, CancellationToken cancellationToken)
    {
        var accessToken = _jwtService.CreateAccessToken(BuildClaims(user));
        var refreshToken = _jwtService.CreateRefreshToken();
        var refreshTokenExpiresAt = DateTime.UtcNow.AddDays(_jwtService.GetRefreshTokenExpiryInDays());

        await _dbContext.AuthTokens.AddAsync(new AuthToken
        {
            Token = refreshToken,
            ExpiresAt = refreshTokenExpiresAt,
            UserId = user.Id
        }, cancellationToken);

        await _dbContext.SaveChangesAsync(cancellationToken);

        return new AuthTokenResult(accessToken, refreshToken, refreshTokenExpiresAt);
    }

    private static List<Claim> BuildClaims(AppUser user) =>
    [
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Name, user.UserName ?? string.Empty),
        new Claim("DisplayName", $"{user.FirstName} {user.LastName}".Trim())
    ];
}
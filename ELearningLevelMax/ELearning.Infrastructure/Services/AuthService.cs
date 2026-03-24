using System.Security.Claims;
using ELearning.Application.Common;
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

    public async Task<Result<AppUser>> LoginAsync(string username, string password, CancellationToken cancellationToken)
    {
        try
        {
            Console.WriteLine($"Attempting login for user: {username}");
            var user = await _userManager.FindByNameAsync(username);
            if (user is null || !await _userManager.CheckPasswordAsync(user, password))
            {
                return Result<AppUser>.Failure("Tên đăng nhập hoặc mật khẩu không đúng", StatusCode.Unauthorized);
            }

            return Result<AppUser>.Success(user);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Login error: {ex.Message}");
            return Result<AppUser>.Failure("Đã xảy ra lỗi trong quá trình đăng nhập", StatusCode.InternalServerError);
            throw;
        }
    }

    public async Task<IdentityResult> RegisterAsync(
        string username,
        string email,
        string firstName,
        string lastName,
        string password,
        CancellationToken cancellationToken)
    {
        try
        {
            var isExists = await _userManager.Users.AnyAsync(
                        x => x.UserName == username || x.Email == email,
                        cancellationToken);

            if (isExists)
                return IdentityResult.Failed(new IdentityError { Description = "Tên đăng nhập hoặc email đã tồn tại" });

            var user = new AppUser
            {
                UserName = username,
                Email = email,
                FirstName = firstName,
                LastName = lastName
            };

            IdentityResult result = await _userManager.CreateAsync(user, password);

            return result;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Registration error: {ex.Message}");
            return IdentityResult.Failed(new IdentityError { Description = "Đã xảy ra lỗi trong quá trình đăng ký" });
            throw;
        }

    }

    public async Task<Result<AuthTokenResult>> GoogleLoginAsync(string idToken, CancellationToken cancellationToken)
    {
        var clientId = _configuration["GoogleAuth:ClientId"];
        var payload = await GoogleJsonWebSignature.ValidateAsync(
            idToken,
            new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = string.IsNullOrWhiteSpace(clientId) ? null : new[] { clientId }
            });

        if (payload is null || string.IsNullOrWhiteSpace(payload.Email))
            return Result<AuthTokenResult>.Failure("Invalid Google token", StatusCode.BadRequest);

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
                return Result<AuthTokenResult>.Failure("Failed to create user", StatusCode.InternalServerError);
        }

        var authTokens = await IssueTokensAsync(user, cancellationToken);
        return Result<AuthTokenResult>.Success(authTokens);
    }

    public async Task LogoutAsync(string refreshToken, CancellationToken cancellationToken)
    {
        var token = await _dbContext.AuthTokens
            .FirstOrDefaultAsync(x => x.Token == refreshToken, cancellationToken);

        if (token is null) return;

        _dbContext.AuthTokens.Remove(token);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<Result<string>> RefreshAccessTokenAsync(string refreshToken, CancellationToken cancellationToken)
    {
        var token = await _dbContext.AuthTokens
            .FirstOrDefaultAsync(x => x.Token == refreshToken, cancellationToken);

        if (token is null || token.ExpiresAt <= DateTime.UtcNow)
            return Result<string>.Failure("Refresh token không hợp lệ hoặc đã hết hạn", StatusCode.Unauthorized);

        var user = await _userManager.FindByIdAsync(token.UserId.ToString());
        if (user is null)
            return Result<string>.Failure("Người dùng không tồn tại", StatusCode.NotFound);

        return Result<string>.Success(_jwtService.CreateAccessToken(user));
    }

    public async Task<AuthTokenResult> IssueTokensAsync(AppUser user, CancellationToken cancellationToken)
    {
        var accessToken = _jwtService.CreateAccessToken(user);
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


}
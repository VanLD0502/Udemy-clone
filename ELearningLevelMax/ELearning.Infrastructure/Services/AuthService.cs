using System.Security.Claims;
using ELearning.Application.Common;
using ELearning.Application.Common.Settings;
using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;

namespace ELearning.Infrastructure.Services;

public sealed class AuthService : IAuthService
{
    private readonly UserManager<AppUser> _userManager;
    private readonly AppDbContext _dbContext;
    private readonly IJwtService _jwtService;
    private readonly IConfiguration _configuration;

    private readonly string DefaultAvatarUrl;
    private readonly S3Setting _s3Setting;
    public AuthService(
        UserManager<AppUser> userManager,
        AppDbContext dbContext,
        IJwtService jwtService,
        IConfiguration configuration, IOptions<S3Setting> s3Setting)
    {
        _userManager = userManager;
        _dbContext = dbContext;
        _jwtService = jwtService;
        _configuration = configuration;
        _s3Setting = s3Setting.Value;
        DefaultAvatarUrl = $"{_s3Setting.BaseUrl}/avatars/avatardefault.jpg";
    }

    public async Task<Result<AppUser>> LoginAsync(string email, string password, CancellationToken cancellationToken)
    {
        try
        {
            Console.WriteLine($"Attempting login for user: {email}");
            var user = await _userManager.FindByEmailAsync(email);
            if (user is null || !await _userManager.CheckPasswordAsync(user, password))
            {
                return Result<AppUser>.Failure("Email hoặc mật khẩu không đúng", StatusCode.Unauthorized);
            }

            return Result<AppUser>.Success(user);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Login error: {ex.Message}");
            return Result<AppUser>.Failure("Đã xảy ra lỗi trong quá trình đăng nhập", StatusCode.InternalServerError);
        }
    }

    public async Task<IdentityResult> RegisterAsync(
        string email,
        string fullName,
        string password,
        string countryCode,
        string currencyCode,
        CancellationToken cancellationToken)
    {
        try
        {
            var isExists = await _userManager.Users.AnyAsync(
                        x => x.Email == email,
                        cancellationToken);

            if (isExists)
                return IdentityResult.Failed(new IdentityError { Description = "Tên đăng nhập hoặc email đã tồn tại" });

            var user = new AppUser
            {
                UserName = email,
                Email = email,
                FullName = fullName,
                CountryCode = countryCode,
                CurrencyCode = currencyCode,
                AvatarUrl = DefaultAvatarUrl
            };

            IdentityResult result = await _userManager.CreateAsync(user, password);

            return result;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Registration error: {ex.Message}");
            return IdentityResult.Failed(new IdentityError { Description = "Đã xảy ra lỗi trong quá trình đăng ký" });
        }
    }

    public async Task<Result<AuthTokenResult>> GoogleLoginAsync(string idToken, string ipAddress, string userAgent, CancellationToken cancellationToken)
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
                FullName = $"{payload.GivenName} {payload.FamilyName}".Trim(),
            };

            var createResult = await _userManager.CreateAsync(user);
            if (!createResult.Succeeded)
                return Result<AuthTokenResult>.Failure("Failed to create user", StatusCode.InternalServerError);
        }

        return Result<AuthTokenResult>.Success(await IssueTokensAsync(user, ipAddress, userAgent, cancellationToken));
    }

    public async Task LogoutAsync(string refreshToken, CancellationToken cancellationToken)
    {
        var token = await _dbContext.AuthTokens
            .FirstOrDefaultAsync(x => x.Token == refreshToken, cancellationToken);

        if (token is null) return;

        _dbContext.AuthTokens.Remove(token);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<Result<AuthTokenResult>> RefreshAccessTokenAsync(string refreshToken, string ipAddress, string userAgent, CancellationToken cancellationToken)
    {
        var oldToken = await _dbContext.AuthTokens
            .FirstOrDefaultAsync(x => x.Token == refreshToken, cancellationToken);

        // 1. Nếu không tìm thấy hoặc đã hết hạn -> 401
        if (oldToken is null || oldToken.ExpiresAt <= DateTime.UtcNow)
            return Result<AuthTokenResult>.Failure("Refresh token không hợp lệ hoặc đã hết hạn", StatusCode.Unauthorized);

        // 2. PHÁT HIỆN SỬ DỤNG LẠI (REUSE DETECTION)
        if (oldToken.IsRevoked)
        {
            // Báo động: Token này đã được dùng/hủy trước đó rồi! 
            // Có khả năng token đã bị lộ. Xóa sạch mọi phiên đăng nhập của User này để bảo mật.
            var allUserTokens = await _dbContext.AuthTokens
                .Where(x => x.UserId == oldToken.UserId)
                .ToListAsync(cancellationToken);
            
            _dbContext.AuthTokens.RemoveRange(allUserTokens);
            await _dbContext.SaveChangesAsync(cancellationToken);

            return Result<AuthTokenResult>.Failure("Phát hiện hành vi truy cập nghi vấn. Tất cả phiên đăng nhập đã bị hủy để bảo mật.", StatusCode.Unauthorized);
        }

        var user = await _userManager.FindByIdAsync(oldToken.UserId.ToString());
        if (user is null)
            return Result<AuthTokenResult>.Failure("Người dùng không tồn tại", StatusCode.NotFound);

        // --- TOKEN ROTATION ---
        
        // 3. Thay vì xóa, ta chỉ đánh dấu là đã Revoked
        oldToken.IsRevoked = true;
        oldToken.RevokedAt = DateTime.UtcNow;
        _dbContext.AuthTokens.Update(oldToken);
        
        // 4. Phát hành cặp mới
        var result = await IssueTokensAsync(user, ipAddress, userAgent, cancellationToken);
        
        return Result<AuthTokenResult>.Success(result);
    }

    public async Task<AuthTokenResult> IssueTokensAsync(AppUser user, string ipAddress, string userAgent, CancellationToken cancellationToken)
    {
        var accessToken = await _jwtService.CreateAccessToken(user);
        var refreshToken = _jwtService.CreateRefreshToken();
        var refreshTokenExpiresAt = DateTime.UtcNow.AddDays(_jwtService.GetRefreshTokenExpiryInDays());

        await _dbContext.AuthTokens.AddAsync(new AuthToken
        {
            Token = refreshToken,
            ExpiresAt = refreshTokenExpiresAt,
            UserId = user.Id,
            CreatedByIp = ipAddress,
            UserAgent = userAgent,
            CreatedAt = DateTime.UtcNow
        }, cancellationToken);

        await _dbContext.SaveChangesAsync(cancellationToken);

        return new AuthTokenResult(accessToken, refreshToken, refreshTokenExpiresAt);
    }
}
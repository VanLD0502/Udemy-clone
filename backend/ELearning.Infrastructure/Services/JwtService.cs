using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using ELearning.Application.Interfaces;
using ELearning.Common.Settings;
using ELearning.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace ELearning.Infrastructure.Services;

public class JwtService : IJwtService
{
    private readonly JwtSettings _jwtOptions;
    private readonly UserManager<AppUser> _userManager;
    private readonly RoleManager<IdentityRole<long>> _roleManager;

    public JwtService(IOptions<JwtSettings> jwtOptions, UserManager<AppUser> userManager, RoleManager<IdentityRole<long>> roleManager)
    {
        _jwtOptions = jwtOptions.Value;
        _userManager = userManager;
        _roleManager = roleManager;
    }
    public async Task<string> CreateAccessToken(AppUser user)
    {
        var claims = await BuildClaims(user);

        var key = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(_jwtOptions.Key));

        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);


        var token = new JwtSecurityToken(
            expires: DateTime.Now.AddMinutes(_jwtOptions.ExpiryInMinutes),
            claims: claims,
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public string CreateRefreshToken()
    {
        var randomNumber = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomNumber);
        return Convert.ToBase64String(randomNumber);
    }

    public int GetRefreshTokenExpiryInDays()
    {
        return _jwtOptions.RefreshTokenExpiryInDays;
    }

    private async Task<List<Claim>> BuildClaims(AppUser user)
    {
        var roles = await _userManager.GetRolesAsync(user);

        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.UserName ?? string.Empty),
            new Claim("FullName", $"{user.FullName}".Trim()),
            new Claim("CurrencyCode", user.CurrencyCode ?? "VND")
        };

        foreach (var roleName in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, roleName));

            // Fetch permission claims for this role
            var role = await _roleManager.FindByNameAsync(roleName);
            if (role != null)
            {
                var roleClaims = await _roleManager.GetClaimsAsync(role);
                foreach (var claim in roleClaims.Where(c => c.Type == "Permission"))
                {
                    claims.Add(claim);
                }
            }
        }

        return claims;
    }
}

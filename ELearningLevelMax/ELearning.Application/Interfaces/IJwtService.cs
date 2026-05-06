
using System.Security.Claims;
using ELearning.Domain.Entities;

namespace ELearning.Application.Interfaces;


public interface IJwtService
{
    Task<string> CreateAccessToken(AppUser user);
    public string CreateRefreshToken();
    public int GetRefreshTokenExpiryInDays();

}

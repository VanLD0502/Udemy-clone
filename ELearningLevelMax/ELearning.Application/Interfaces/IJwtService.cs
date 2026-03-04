using System.Security.Claims;

namespace ELearning.Application.Interfaces;


public interface IJwtService
{
    string CreateAccessToken(IEnumerable<Claim> claims);
    public string CreateRefreshToken();
    public int GetRefreshTokenExpiryInDays();

}
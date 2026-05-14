using System.Security.Claims;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using Microsoft.AspNetCore.Http;
namespace ELearning.Infrastructure.Services;

public class IdentityService : IIdentityService
{
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IUnitOfWork _unitOfWork;

    public IdentityService(IHttpContextAccessor httpContextAccessor, IUnitOfWork unitOfWork)
    {
        _httpContextAccessor = httpContextAccessor;
        _unitOfWork = unitOfWork;
    }

    public long GetUserId()
    {
        var userId = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        return userId != null ? long.Parse(userId) : 0;
    }

    public string GetCurrencyCode()
    {
        var currencyCode = _httpContextAccessor.HttpContext?.User?.FindFirst("CurrencyCode")?.Value;

        return string.IsNullOrWhiteSpace(currencyCode) ? "VND" : currencyCode;
    }

    public async Task<string?> GetUserNameByIdAsync(long userId)
    {
        var user = await _unitOfWork.Repository<AppUser>().FirstOrDefaultAsync(u => u.Id == userId);
        return user?.UserName; // Theo bạn nói Email chính là UserName
    }

    public bool IsAdmin()
    {
        return _httpContextAccessor.HttpContext?.User?.IsInRole("Admin") ?? false;
    }
}

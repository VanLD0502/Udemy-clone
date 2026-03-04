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

    public string GetUserId()
    {
        var userId = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
            throw new Exception("User not authenticated.");
        return userId;
    }

    public Task<bool> IsOwnerAsync(string userId, Guid courseId)
    {
        return _unitOfWork.Repository<Course>().AnyAsync(c => c.Id == courseId && c.InstructorId == userId);
    }

}
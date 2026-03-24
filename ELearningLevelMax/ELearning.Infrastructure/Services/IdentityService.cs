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

        return userId != null ? long.Parse(userId) : throw new InvalidOperationException("User ID claim not found.");
    }

    public Task<bool> IsOwnerAsync(long userId, long courseId)
    {
        return _unitOfWork.Repository<Course>().AnyAsync(c => c.Id == courseId && c.InstructorId == userId);
    }

}
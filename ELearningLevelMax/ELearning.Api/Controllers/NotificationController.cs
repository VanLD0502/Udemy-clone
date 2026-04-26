using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Models.Entities.Courses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public NotificationController(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    [HttpGet]
    public async Task<IActionResult> GetNotifications([FromQuery] int? limit)
    {
        var userId = _identityService.GetUserId();
        var notifications = await _unitOfWork.Repository<Notification>()
            .GetAllAsync(n => n.UserId == userId);
            
        var sortedNotifications = notifications.OrderByDescending(n => n.CreatedAt);
        
        if (limit.HasValue && limit.Value > 0)
        {
            return Ok(sortedNotifications.Take(limit.Value).ToList());
        }

        return Ok(sortedNotifications.ToList());
    }

    [HttpPost("{id}/read")]
    public async Task<IActionResult> MarkAsRead(long id)
    {
        var notification = await _unitOfWork.Repository<Notification>().GetByIdAsync(id);
        if (notification == null) return NotFound();

        notification.IsRead = true;
        await _unitOfWork.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("mark-all-read")]
    public async Task<IActionResult> MarkAllAsRead()
    {
        var userId = _identityService.GetUserId();
        var notifications = await _unitOfWork.Repository<Notification>().GetAllAsync(n => n.UserId == userId && !n.IsRead);
        
        foreach (var n in notifications)
        {
            n.IsRead = true;
        }
        
        await _unitOfWork.SaveChangesAsync();
        return Ok();
    }
}

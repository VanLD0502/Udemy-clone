using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using ELearning.Infrastructure.Realtime;
using Microsoft.AspNetCore.SignalR;

namespace ELearning.Infrastructure.Services;

public class NotificationService : INotificationService
{
    private readonly IHubContext<NotificationHub> _hubContext;
    private readonly IUnitOfWork _unitOfWork;

    public NotificationService(IHubContext<NotificationHub> hubContext, IUnitOfWork unitOfWork)
    {
        _hubContext = hubContext;
        _unitOfWork = unitOfWork;
    }

    public async Task NotifyCartUpdatedAsync(string userId)
    {
        await _hubContext.Clients.User(userId).SendAsync("CartUpdated");
    }

    public async Task NotifyNewNotificationAsync(string userId)
    {
        await _hubContext.Clients.User(userId).SendAsync("NewNotification");
    }

    public async Task SaveAndNotifyAsync(Notification notification, CancellationToken cancellationToken = default)
    {
        _unitOfWork.Repository<Notification>().Add(notification);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await NotifyNewNotificationAsync(notification.UserId.ToString());
    }

    public async Task NotifyCourseMaintenanceAsync(long courseId, string message, string type)
    {
        await _hubContext.Clients.All.SendAsync("CourseMaintenance", new { courseId, message, type });
    }

    public async Task SendMaintenanceNotificationsAsync(long courseId, string title, string message, string relatedUrl)
    {
        var studentIds = await _unitOfWork.Repository<Enrollment>().GetSelectAsync(
            selector: e => e.UserId,
            predicate: e => e.CourseId == courseId,
            distinct: true
        );

        if (studentIds.Count == 0) return;

        var notificationRepo = _unitOfWork.Repository<Notification>();
        foreach (var userId in studentIds)
        {
            notificationRepo.Add(new Notification
            {
                UserId = userId,
                Type = NotificationType.CourseMaintenance,
                Title = title,
                Message = message,
                RelatedUrl = relatedUrl,
                TargetId = courseId
            });
        }

        // Single save for all notifications
        await _unitOfWork.SaveChangesAsync();

        // Notify all students via SignalR (Bulk push if supported by the Hub)
        var studentIdStrings = studentIds.Select(id => id.ToString()).ToList();
        await _hubContext.Clients.Users(studentIdStrings).SendAsync("NewNotification");
    }
}


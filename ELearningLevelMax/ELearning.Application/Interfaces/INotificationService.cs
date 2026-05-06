using ELearning.Domain.Entities;

namespace ELearning.Application.Interfaces;

public interface INotificationService
{
    Task NotifyCartUpdatedAsync(string userId);
    Task NotifyNewNotificationAsync(string userId);
    Task SaveAndNotifyAsync(Notification notification, CancellationToken cancellationToken = default);
    Task NotifyCourseMaintenanceAsync(long courseId, string message, string type);
    Task SendMaintenanceNotificationsAsync(long courseId, string title, string message, string relatedUrl);
}


using ELearning.Models.Entities.Courses;

namespace ELearning.Application.Interfaces;

public interface INotificationService
{
    Task NotifyCartUpdatedAsync(string userId);
    Task NotifyNewNotificationAsync(string userId);
    Task SaveAndNotifyAsync(Notification notification, CancellationToken cancellationToken = default);
}

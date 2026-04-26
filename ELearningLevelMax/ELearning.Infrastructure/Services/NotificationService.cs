using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Infrastructure.Realtime;
using ELearning.Models.Entities.Courses;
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
}

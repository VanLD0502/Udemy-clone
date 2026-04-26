using ELearning.Application.DTOs.Course;
using ELearning.Application.Interfaces;
using ELearning.Domain.Enums;
using ELearning.Infrastructure.Realtime;
using ELearning.Models.Entities.Courses;
using Microsoft.AspNetCore.SignalR;

namespace ELearning.Infrastructure.Services;

public class ReviewNotificationService : IReviewNotificationService
{
    private readonly IHubContext<ReviewNotificationHub> _hubContext;
    private readonly INotificationService _notificationService;

    public ReviewNotificationService(IHubContext<ReviewNotificationHub> hubContext, INotificationService notificationService)
    {
        _hubContext = hubContext;
        _notificationService = notificationService;
    }

    public async Task NotifyReviewAuthorizationRequestAsync(long receiverAdminId, ReviewAuthorizationNotificationDto payload, CancellationToken cancellationToken = default)
    {
        var notification = new Notification
        {
            UserId = receiverAdminId,
            TargetId = payload.CourseId,
            Type = NotificationType.ReviewAuthorizationRequest,
            Title = "Yêu cầu nhường quyền Review",
            Message = $"{payload.RequesterAdminName} đã gửi yêu cầu nhường quyền review khóa học cho bạn. Lời nhắn: {payload.Message}",
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };
        
        await _notificationService.SaveAndNotifyAsync(notification, cancellationToken);
        
        payload.Type = NotificationType.ReviewAuthorizationRequest;
        await _hubContext.Clients.User(receiverAdminId.ToString()).SendAsync(
            "ReviewAuthorizationRequested",
            payload,
            cancellationToken);
    }

    public async Task NotifyReviewAuthorizationResponseAsync(long requesterAdminId, ReviewAuthorizationResponseDto payload, CancellationToken cancellationToken = default)
    {
        payload.Type = payload.Accepted ? NotificationType.CourseUpdate : NotificationType.System;
        await _hubContext.Clients.User(requesterAdminId.ToString()).SendAsync(
            "ReviewAuthorizationResponded",
            payload,
            cancellationToken);
    }
}

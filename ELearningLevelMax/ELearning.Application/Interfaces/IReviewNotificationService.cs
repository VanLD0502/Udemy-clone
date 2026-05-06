using ELearning.Application.Features.Courses.DTOs;


namespace ELearning.Application.Interfaces;

public interface IReviewNotificationService
{
    Task NotifyReviewAuthorizationRequestAsync(long receiverAdminId, ReviewAuthorizationNotificationDto payload, CancellationToken cancellationToken = default);
    Task NotifyReviewAuthorizationResponseAsync(long requesterAdminId, ReviewAuthorizationResponseDto payload, CancellationToken cancellationToken = default);
}





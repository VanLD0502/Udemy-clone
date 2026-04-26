namespace ELearning.Application.DTOs.Course;

public class ReviewAuthorizationNotificationDto
{
    public long CourseId { get; set; }
    public long RequesterAdminId { get; set; }
    public string RequesterAdminName { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public ELearning.Domain.Enums.NotificationType Type { get; set; } = ELearning.Domain.Enums.NotificationType.ReviewAuthorizationRequest;
}

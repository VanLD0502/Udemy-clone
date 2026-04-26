namespace ELearning.Application.DTOs.Course;

public class ReviewAuthorizationResponseDto
{
    public long CourseId { get; set; }
    public bool Accepted { get; set; }
    public string Message { get; set; } = string.Empty;
    public ELearning.Domain.Enums.NotificationType Type { get; set; }
}



namespace ELearning.Application.Features.Courses.DTOs;

public class ReviewAuthorizationResponseDto
{
    public long CourseId { get; set; }
    public bool Accepted { get; set; }
    public string Message { get; set; } = string.Empty;
    public ELearning.Domain.Enums.NotificationType Type { get; set; }
}







namespace ELearning.Application.DTOs.Course;

public class CourseReviewSessionDto
{
    public long CourseId { get; set; }
    public bool IsReviewing { get; set; }
    public bool IsCurrentAdminReviewer { get; set; }
    public long? ReviewingAdminId { get; set; }
    public string? ReviewingAdminName { get; set; }
    public string? ReviewingAdminProfileUrl { get; set; }
    public DateTime? LockedAt { get; set; }
}

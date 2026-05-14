namespace ELearning.Application.Features.Enrollments.DTOs;

public class MyEnrollmentDto
{
    public long Id { get; set; }
    public long CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseSlug { get; set; } = string.Empty;
    public string InstructorName { get; set; } = string.Empty;
    public string ThumbnailUrl { get; set; } = string.Empty;
    public DateTime EnrolledAt { get; set; }
}

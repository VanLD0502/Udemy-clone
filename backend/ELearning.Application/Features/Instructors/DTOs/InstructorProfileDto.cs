using ELearning.Application.Features.Courses.DTOs;

namespace ELearning.Application.Features.Instructors.DTOs;

public class InstructorProfileDto
{
    public long Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? HeadLine { get; set; }
    public string? Bio { get; set; }
    public string? AvatarUrl { get; set; }
    public string? FacebookUrl { get; set; }
    public string? LinkedinUrl { get; set; }
    public string? TikTokUrl { get; set; }
    public string? InstagramUrl { get; set; }
    public string? WebsiteUrl { get; set; }
    
    // Statistics
    public int TotalStudents { get; set; }
    public int TotalReviews { get; set; }
    public double AverageRating { get; set; }
    public int TotalCourses { get; set; }
    
    // Courses authored by this instructor
    public List<CourseDto> Courses { get; set; } = new();
}

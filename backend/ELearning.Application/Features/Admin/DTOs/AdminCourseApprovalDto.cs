using ELearning.Domain.Enums;



namespace ELearning.Application.Features.Admin.DTOs;

public class AdminCourseApprovalDto
{
    public long Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public long InstructorId { get; set; }
    public string InstructorName { get; set; } = string.Empty;
    public DateTime? CreatedAt { get; set; }
    public CourseStatus? Status { get; set; }
}








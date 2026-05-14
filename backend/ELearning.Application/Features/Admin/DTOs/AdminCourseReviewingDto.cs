using ELearning.Domain.Enums;



namespace ELearning.Application.Features.Admin.DTOs;

public class AdminCourseReviewingDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
    public ReviewStatus Status { get; set; }
    public int? ReviewerId { get; set; }

    // Ánh xạ từ ReviewAdmin.FullName hoặc Name -> ReviewingAdminName
    public string ReviewerFullName { get; set; } = string.Empty;
}









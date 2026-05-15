namespace ELearning.Application.Features.Instructors.DTOs;

public class CoursePerformanceDto
{
    public long Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int StudentCount { get; set; }
    public decimal TotalRevenue { get; set; }
    public double Rating { get; set; }
    public string Status { get; set; } = string.Empty;
    public string ThumbnailKey { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
}

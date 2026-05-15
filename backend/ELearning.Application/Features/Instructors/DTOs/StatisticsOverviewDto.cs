namespace ELearning.Application.Features.Instructors.DTOs;

public class StatisticsOverviewDto
{
    public int TotalStudents { get; set; }
    public int TotalCourses { get; set; }
    public decimal TotalEarnings { get; set; }
    public decimal MonthlyEarnings { get; set; }
    public decimal AvailableBalance { get; set; }
    public decimal PendingBalance { get; set; }
    public decimal TotalRefunded { get; set; }
}



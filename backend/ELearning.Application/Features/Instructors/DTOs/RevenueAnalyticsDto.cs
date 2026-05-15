namespace ELearning.Application.Features.Instructors.DTOs;

public class RevenueAnalyticsDto
{
    public List<RevenuePointDto> RevenuePoints { get; set; } = new();
    public decimal TotalRevenue { get; set; }
    public int TotalSales { get; set; }
}

public class RevenuePointDto
{
    public string Date { get; set; } = string.Empty; // Format YYYY-MM-DD or Month Name
    public decimal Amount { get; set; }
    public decimal RefundAmount { get; set; }
    public int SalesCount { get; set; }
}

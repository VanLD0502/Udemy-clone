namespace ELearning.Application.Features.Instructors.DTOs;

public class PayoutHistoryDto
{
    public long Id { get; set; }
    public decimal Amount { get; set; }
    public string Status { get; set; } = string.Empty;
    public string PaymentProvider { get; set; } = string.Empty;
    public string ProviderValue { get; set; } = string.Empty;
    public DateTime? CreatedAt { get; set; }
    public DateTime? ProcessedAt { get; set; }
    public string? AdminNote { get; set; }
}



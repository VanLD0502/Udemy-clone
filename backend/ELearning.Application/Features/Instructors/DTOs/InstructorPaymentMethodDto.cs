namespace ELearning.Application.Features.Instructors.DTOs;

public class InstructorPaymentMethodDto
{
    public long Id { get; set; }
    public string Provider { get; set; } = string.Empty;
    public string ProviderValue { get; set; } = string.Empty;
    public string AccountHolderName { get; set; } = string.Empty;
    public bool IsDefault { get; set; }
}

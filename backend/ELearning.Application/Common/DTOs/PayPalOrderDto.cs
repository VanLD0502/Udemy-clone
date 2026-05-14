namespace ELearning.Application.Common.DTOs;

public class PayPalOrderDto
{
    public string Id { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public List<PayPalLinkDto> Links { get; set; } = new();
}




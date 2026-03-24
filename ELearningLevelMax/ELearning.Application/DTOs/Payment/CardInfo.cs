
namespace ELearning.Application.DTOs.Payment;

public class CardInfo
{
    public string Number { get; init; } = string.Empty;
    public string ExpiryMonth { get; init; } = string.Empty;
    public string ExpiryYear { get; init; } = string.Empty;
    public string Cvc { get; init; } = string.Empty;
    public string CardholderName { get; init; } = string.Empty;
}
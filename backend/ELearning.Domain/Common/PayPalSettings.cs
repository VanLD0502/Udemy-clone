
namespace ELearning.Domain.Common;

public class PayPalSettings
{
    public string ClientId { get; set; } = "";
    public string Secret { get; set; } = "";
    public string Mode { get; set; } = "sandbox"; // sandbox or live

    public string BaseUrl => Mode == "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com";
}

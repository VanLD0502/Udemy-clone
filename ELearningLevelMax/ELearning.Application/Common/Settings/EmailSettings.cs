
namespace ELearning.Application.Common.Settings;

public class EmailSettings
{
    public string DefaultSender { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string Server { get; set; } = string.Empty;
    public int Port { get; set; }
    public string Password { get; set; } = string.Empty;
}

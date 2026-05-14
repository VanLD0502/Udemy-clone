
namespace ELearning.Application.Common.Settings;

public class EmailSettings
{
    public string DefaultSender { get; set; } = null!;
    public string DisplayName { get; set; } = null!;
    public string Server { get; set; } = null!;
    public int Port { get; set; }
    public string Password { get; set; } = null!;
}

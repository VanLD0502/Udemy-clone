
namespace ELearning.Common.Settings
{
    public class JwtSettings
    {
        public string Key { get; set; } = null!;
        public int ExpiryInMinutes { get; set; }
        public int RefreshTokenExpiryInDays { get; set; }
    }
}

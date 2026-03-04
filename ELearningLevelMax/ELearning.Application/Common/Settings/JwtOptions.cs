
namespace ELearning.Common.Settings
{
    public class JwtOptions
    {
        public string Key { get; set; } = null!;
        public int ExpiryInMinutes { get; set; }
        public int RefreshTokenExpiryInDays { get; set; }
    }
}
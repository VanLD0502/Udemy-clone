namespace ELearning.Application.Interfaces;

public interface IIdentityService
{
    long GetUserId();
    string GetCurrencyCode();
    Task<string?> GetUserNameByIdAsync(long userId);
    bool IsAdmin();
}

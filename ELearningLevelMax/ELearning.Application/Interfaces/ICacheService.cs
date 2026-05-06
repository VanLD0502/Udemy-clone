

namespace ELearning.Application.Interfaces;

public interface ICacheService
{
    Task<T?> GetAsync<T>(string key);
    Task<IReadOnlyList<T?>> GetManyAsync<T>(IEnumerable<string> keys);

    Task<bool> SetAsync<T>(string key, T value, TimeSpan? expiry = null);
    Task<bool> SetManyAsync<T>(Dictionary<string, T> values, TimeSpan? expiry = null);

    Task<bool> RemoveAsync(string key);
    Task<long> RemoveManyAsync(IEnumerable<string> keys);

    Task<bool> ExistsAsync(string key);

    Task<bool> RefreshAsync(string key, TimeSpan expiry);
}

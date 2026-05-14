

using System.Text.Json;
using ELearning.Application.Interfaces;
using StackExchange.Redis;

public class RedisCacheService : ICacheService
{
    private readonly IDatabase _db;

    public RedisCacheService(IConnectionMultiplexer redis)
    {
        _db = redis.GetDatabase();
    }

    public async Task<T?> GetAsync<T>(string key)
    {
        var value = await _db.StringGetAsync(key);
        if (value.IsNullOrEmpty) return default;

        return JsonSerializer.Deserialize<T>(value!);
    }

    public async Task<IReadOnlyList<T?>> GetManyAsync<T>(IEnumerable<string> keys)
    {
        var redisKeys = keys.Select(static key => (RedisKey)key).ToArray();
        if (redisKeys.Length == 0)
        {
            return Array.Empty<T?>();
        }

        var values = await _db.StringGetAsync(redisKeys);
        var results = new T?[values.Length];

        for (var i = 0; i < values.Length; i++)
        {
            results[i] = values[i].IsNullOrEmpty
                ? default
                : JsonSerializer.Deserialize<T>(values[i]!);
        }

        return results;
    }

    public async Task<bool> SetAsync<T>(string key, T value, TimeSpan? expiry = null)
    {
        var json = JsonSerializer.Serialize(value);
        return expiry.HasValue
            ? await _db.StringSetAsync(key, json, expiry.Value)
            : await _db.StringSetAsync(key, json);
    }

    public async Task<bool> SetManyAsync<T>(Dictionary<string, T> values, TimeSpan? expiry = null)
    {
        if (values == null || values.Count == 0) return true;
        try
        {
            var tran = _db.CreateTransaction();

            foreach (var pair in values)
            {
                var json = JsonSerializer.Serialize(pair.Value);
                _ = expiry.HasValue
                    ? tran.StringSetAsync(pair.Key, json, expiry.Value)
                    : tran.StringSetAsync(pair.Key, json);
            }

            // 5. "Chốt đơn" - Gửi toàn bộ gói lệnh đi trong 1 lượt duy nhất.
            // Trả về true nếu toàn bộ gói lệnh được thực thi thành công.
            return await tran.ExecuteAsync();
        }
        catch (Exception ex)
        {
            System.Console.WriteLine($"Error in SetManyAsync: {ex.Message}");
            // 6. Xử lý lỗi (ví dụ: mất kết nối Redis)
            // Bạn có thể log lỗi 'ex' ở đây để kiểm tra sau
            return false;
        }
    }

    public async Task<bool> RemoveAsync(string key)
        => await _db.KeyDeleteAsync(key);

    public async Task<long> RemoveManyAsync(IEnumerable<string> keys)
    {
        var redisKeys = keys.Select(static key => (RedisKey)key).ToArray();
        if (redisKeys.Length == 0)
        {
            return 0;
        }

        return await _db.KeyDeleteAsync(redisKeys);
    }

    public async Task<bool> ExistsAsync(string key)
        => await _db.KeyExistsAsync(key);

    public async Task<bool> RefreshAsync(string key, TimeSpan expiry)
        => await _db.KeyExpireAsync(key, expiry);
}

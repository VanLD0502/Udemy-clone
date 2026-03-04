namespace ELearning.Application.Interfaces;

public interface IStorageService
{
    Task<bool> ObjectExistsAsync(string bucket, string key);
    Task DownloadAsync(string bucket, string key, string localPath);
    Task UploadAsync(string bucket, string key, Stream stream);
    Task<string> GeneratePresignedUploadUrlAsync(
    string bucket,
    string key,
    string contentType,
    int expiresMinutes = 10);
    Task<string> GeneratePresignedDownloadUrlAsync(string bucket, string key, int expiresMinutes);
}
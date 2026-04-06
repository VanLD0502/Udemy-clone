using ELearning.Application.DTOs.Assets;
using ELearning.Application.DTOs.Media;

namespace ELearning.Application.Interfaces;

public class PresignedPost
{
    public string Url { get; set; } = string.Empty;
    public Dictionary<string, string> Fields { get; set; } = new Dictionary<string, string>();
}
public interface IStorageService
{
    Task<bool> ObjectExistsAsync(string bucket, string key);
    Task DownloadAsync(string bucket, string key, string localPath);
    Task DeleteObjectAsync(string bucket, string key);
    Task UploadAsync(string bucket, string key, Stream stream, string contentType);
    public Task<FileMetaData> GetFileMetadataAsync(string bucket, string key);
    Task<string> GeneratePresignedUploadUrlAsync(
    string bucket,
    string key,
    string contentType,
    int expiresMinutes = 10);
    Task<string> GeneratePresignedDownloadUrlAsync(string bucket, string key, int expiresMinutes);

    public Task<SignatureResponse> GetPresignedPost(SignatureRequest request);
    public Task<string> InitiateAsync(string bucket, string fileName, string contentType);
    public Task<string> CompleteAsync(
        string bucket, string uploadId, string key, List<PartETagRequest> parts);

    public Task<string> UploadPartAsync(
        string bucket, string uploadId, string key, int partNumber, Stream partStream, long partSize);

    public string SignRequest(string stringToSign);
};
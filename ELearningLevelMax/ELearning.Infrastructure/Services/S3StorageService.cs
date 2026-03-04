using System;
using Amazon.S3;
using Amazon.S3.Model;
using ELearning.Application.Interfaces;

namespace ELearning.Infrastructure.Services;

public class S3StorageService : IStorageService
{
    private readonly IAmazonS3 _s3;

    public S3StorageService(IAmazonS3 s3)
    {
        _s3 = s3;
    }

    public async Task<bool> ObjectExistsAsync(string bucket, string key)
    {
        try
        {
            await _s3.GetObjectMetadataAsync(new GetObjectMetadataRequest
            {
                BucketName = bucket,
                Key = key
            });

            return true;
        }
        catch (AmazonS3Exception ex)
            when (ex.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            return false;
        }
    }

    public async Task DownloadAsync(string bucket, string key, string localPath)
    {
        using var response = await _s3.GetObjectAsync(bucket, key);
        await response.WriteResponseStreamToFileAsync(localPath, false, CancellationToken.None);
    }

    public async Task UploadAsync(string bucket, string key, Stream stream)
    {
        await _s3.PutObjectAsync(new PutObjectRequest
        {
            BucketName = bucket,
            Key = key,
            InputStream = stream
        });
    }

    public Task<string> GeneratePresignedUploadUrlAsync(
    string bucket,
    string key,
    string contentType,
    int expiresMinutes = 10)
    {
        var request = new GetPreSignedUrlRequest
        {
            BucketName = bucket,
            Key = key,
            Verb = HttpVerb.PUT,
            Expires = DateTime.UtcNow.AddMinutes(expiresMinutes),
            ContentType = contentType,
            Protocol = Protocol.HTTP
        };

        var url = _s3.GetPreSignedURL(request);

        return Task.FromResult(url);
    }

    public Task<string> GeneratePresignedDownloadUrlAsync(
    string bucket,
    string key,
    int expiresMinutes = 10)
    {
        var request = new GetPreSignedUrlRequest
        {
            BucketName = bucket,
            Key = key,
            Verb = HttpVerb.GET, // 🔥 GET để xem/download
            Expires = DateTime.UtcNow.AddMinutes(expiresMinutes),
            Protocol = Protocol.HTTP // hoặc HTTPS nếu bạn config
        };

        var url = _s3.GetPreSignedURL(request);

        return Task.FromResult(url);
    }
}

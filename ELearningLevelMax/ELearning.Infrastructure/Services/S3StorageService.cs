using System;
using Amazon.S3;
using Amazon.S3.Model;
using ELearning.Application.Common;
using ELearning.Application.DTOs.Media;
using ELearning.Application.Interfaces;
using ELearning.Infrastructure.Commonds;
using FluentValidation;
using MimeKit;
namespace ELearning.Infrastructure.Services;

public class S3StorageService : IStorageService
{
    private readonly IAmazonS3 _s3Client;

    private readonly Dictionary<UploadType, UploadPolicy> _strictPolicies = new() {
    {
        UploadType.Video, new UploadPolicy {
            Bucket = "videos",
            MaxFileSize = 1000000000, // 5G
        }
    },
    {
        UploadType.Image, new UploadPolicy {
            Bucket = "images",
            MaxFileSize = 10000000,// = 10MB
        }
    }
};

    public S3StorageService(IAmazonS3 s3)
    {
        _s3Client = s3;
    }

    public async Task<bool> ObjectExistsAsync(string bucket, string key)
    {
        try
        {
            await _s3Client.GetObjectMetadataAsync(new GetObjectMetadataRequest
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
        using var response = await _s3Client.GetObjectAsync(bucket, key);
        await response.WriteResponseStreamToFileAsync(localPath, false, CancellationToken.None);
    }

    public async Task UploadAsync(string bucket, string key, Stream stream, string contentType)
    {
        await _s3Client.PutObjectAsync(new PutObjectRequest
        {
            BucketName = bucket,
            Key = key,
            InputStream = stream,
            ContentType = contentType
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

        var url = _s3Client.GetPreSignedURL(request);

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



        var url = _s3Client.GetPreSignedURL(request);

        return Task.FromResult(url);
    }

    public async Task<SignatureResponse> GetPresignedPost(SignatureRequest request)
    {
        var policy = _strictPolicies.GetValueOrDefault(request.UploadType);

        if (policy == null)
        {
            throw new ValidationException($"No upload policy defined for {request.UploadType}");
        }

        MimeKit.MimeTypes.TryGetExtension(request.ContentType, out var extension);
        var fileKey = $"{Guid.NewGuid()}{extension ?? ""}";

        var setup = new CreatePresignedPostRequest
        {
            BucketName = policy.Bucket,
            Key = fileKey,
            Expires = DateTime.Now.AddMinutes(policy.ExpireMinutes),
        };

        setup.Fields["Content-Type"] = request.ContentType;
        setup.Fields["acl"] = "public-read";
        setup.Conditions.Add(S3PostCondition.ContentLengthRange(1, policy.MaxFileSize));

        var response = await _s3Client.CreatePresignedPostAsync(setup);

        return new SignatureResponse
        {
            Url = response.Url,
            Fields = response.Fields
        };
    }

    public Task DeleteObjectAsync(string bucket, string key)
    {
        return _s3Client.DeleteObjectAsync(bucket, key);
    }
}

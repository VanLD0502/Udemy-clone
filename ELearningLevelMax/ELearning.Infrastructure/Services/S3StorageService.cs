using System;
using System.Security.Cryptography;
using System.Text;
using Amazon.S3;
using Amazon.S3.Model;
using ELearning.Application.Common.Settings;
using ELearning.Application.DTOs.Assets;
using ELearning.Application.DTOs.Media;
using ELearning.Application.Interfaces;
using Microsoft.Extensions.Options;
namespace ELearning.Infrastructure.Services;

public class S3StorageService : IStorageService
{
    private readonly IAmazonS3 _s3Client;
    private readonly S3Setting _s3Settings;
    private readonly long MaxFileSize = 600L * 1024 * 1024 * 1024; // 600GB

    public S3StorageService(IAmazonS3 s3, IOptions<S3Setting> s3Settings)
    {
        _s3Client = s3;
        _s3Settings = s3Settings.Value;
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
        Console.WriteLine(_s3Settings.BaseUrl);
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
        MimeKit.MimeTypes.TryGetExtension(request.ContentType, out var extension);
        var fileKey = $"{Guid.NewGuid()}{extension ?? ""}";

        var setup = new CreatePresignedPostRequest
        {
            BucketName = request.Bucket,
            Key = fileKey,
            Expires = DateTime.Now.AddMinutes(10),
        };

        setup.Fields["Content-Type"] = request.ContentType;
        setup.Fields["acl"] = "public-read";
        setup.Conditions.Add(S3PostCondition.ContentLengthRange(1, MaxFileSize));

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

    public async Task<FileMetaData> GetFileMetadataAsync(string bucket, string key)
    {
        var response = await _s3Client.GetObjectMetadataAsync(new GetObjectMetadataRequest
        {
            BucketName = bucket,
            Key = key
        });

        return new FileMetaData()
        {
            Size = response.ContentLength,
            ContentType = response.Headers.ContentType
        };
    }

    public async Task<string> InitiateAsync(string bucket, string fileName, string contentType)
    {
        var request = new InitiateMultipartUploadRequest
        {
            BucketName = bucket,
            Key = fileName,
            ContentType = contentType
        };
        var response = await _s3Client.InitiateMultipartUploadAsync(request);
        return response.UploadId;
    }

    // ② Upload từng chunk — trả về ETag
    public async Task<string> UploadPartAsync(
        string bucket, string uploadId, string key, int partNumber, Stream partStream, long partSize)
    {
        var request = new UploadPartRequest
        {
            BucketName = bucket,
            Key = key,
            UploadId = uploadId,
            PartNumber = partNumber,   // 1-based
            InputStream = partStream,
            PartSize = partSize
        };
        var response = await _s3Client.UploadPartAsync(request);
        return response.ETag;
    }

    // ③ Hoàn thành: gửi danh sách ETags theo thứ tự
    public async Task<string> CompleteAsync(
        string bucket, string uploadId, string key, List<PartETagRequest> parts)
    {
        var partETags = parts
            .OrderBy(p => p.PartNumber)
            .Select(p => new Amazon.S3.Model.PartETag(p.PartNumber, p.ETag))
            .ToList();
        // parts phải được sắp xếp theo PartNumber tăng dần!
        var request = new CompleteMultipartUploadRequest
        {
            BucketName = bucket,
            Key = key,
            UploadId = uploadId,
            PartETags = partETags
        };
        var response = await _s3Client.CompleteMultipartUploadAsync(request);
        return response.Location;
    }

    // ④ Hủy — giải phóng chunk tạm trên MinIO
    public async Task AbortAsync(string bucket, string uploadId, string key)
    {
        await _s3Client.AbortMultipartUploadAsync(new AbortMultipartUploadRequest
        {
            BucketName = bucket,
            Key = key,
            UploadId = uploadId
        });
    }

    public string SignRequest(string stringToSign)
    {
        // Chuyển Secret Key và Chuỗi cần ký sang mảng Byte
        var keyBytes = Encoding.UTF8.GetBytes(_s3Settings.SecretKey);
        var messageBytes = Encoding.UTF8.GetBytes(stringToSign);

        using (var hmac = new HMACSHA1(keyBytes))
        {
            var hash = hmac.ComputeHash(messageBytes);
            return Convert.ToBase64String(hash);
        }
    }
}

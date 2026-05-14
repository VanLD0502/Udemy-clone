using ELearning.Application.Features.Assets.DTOs;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using MediatR;


namespace ELearning.Application.Features.Assets.Commands.MultipartUploadInit;

public record MultipartUploadCommand(
    string Method,
    string BucketName,
    string? ObjectKey,
    string? ContentType,
    string? UploadId,
    int? PartNumber,
    string? xAmzAcl,
    string createdDate
) : IRequest<Result<MultipartUploadResponse>>;

public class MultipartUploadHandler
    : IRequestHandler<MultipartUploadCommand, Result<MultipartUploadResponse>>
{
    private readonly IStorageService _storageService;

    public MultipartUploadHandler(IStorageService storageService)
    {
        _storageService = storageService;
    }

    public Task<Result<MultipartUploadResponse>> Handle(
        MultipartUploadCommand request,
        CancellationToken cancellationToken)
    {
        if (request.Method == "POST")
        {
            if (string.IsNullOrEmpty(request.ContentType))
                return Task.FromResult(Result<MultipartUploadResponse>.Failure("ContentType is required."));

            MimeKit.MimeTypes.TryGetExtension(request.ContentType, out var extension);
            var key = Guid.NewGuid() + (extension ?? "");

            // ✅ CanonicalizedAmzHeaders (PHẢI lowercase + sort)
            var amzHeaders = new SortedDictionary<string, string>
            {
                { "x-amz-acl", request.xAmzAcl ?? "public-read" },
                { "x-amz-date", request.createdDate }
            };

            var canonicalHeaders = string.Join("\n",
                amzHeaders.Select(h => $"{h.Key}:{h.Value.Trim()}")) + "\n";

            var resource = $"/{request.BucketName}/{key}?uploads";

            // ✅ FORMAT CHUẨN S3 V2
            var stringToSign =
                $"{request.Method}\n" +
                "\n" +                           // Content-MD5
                $"{request.ContentType}\n" +     // Content-Type
                "\n" +                           // Date (EMPTY vì dùng x-amz-date)
                $"{canonicalHeaders}" +
                $"{resource}";

            var signature = _storageService.SignRequest(stringToSign);

            return Task.FromResult(Result<MultipartUploadResponse>.Success(new MultipartUploadResponse
            {
                Key = key,
                Signature = signature
            }));
        }

        else if (request.Method == "PUT")
        {
            if (string.IsNullOrEmpty(request.UploadId) || request.PartNumber == null)
                return Task.FromResult(Result<MultipartUploadResponse>.Failure("UploadId và PartNumber required."));

            var amzHeaders = new SortedDictionary<string, string>
            {
                { "x-amz-date", request.createdDate }
            };

            var canonicalHeaders = string.Join("\n",
                amzHeaders.Select(h => $"{h.Key}:{h.Value.Trim()}")) + "\n";

            // ⚠️ Query phải đúng thứ tự alphabet
            var resource =
                $"/{request.BucketName}/{request.ObjectKey}" +
                $"?partNumber={request.PartNumber}&uploadId={request.UploadId}";

            var stringToSign =
                $"{request.Method}\n" +
                "\n" +                           // Content-MD5
                "application/octet-stream\n" +   // Content-Type
                "\n" +                           // Date
                $"{canonicalHeaders}" +
                $"{resource}";

            var signature = _storageService.SignRequest(stringToSign);

            return Task.FromResult(Result<MultipartUploadResponse>.Success(new MultipartUploadResponse
            {
                Signature = signature
            }));
        }

        return Task.FromResult(Result<MultipartUploadResponse>.Failure("Unsupported method."));
    }
}





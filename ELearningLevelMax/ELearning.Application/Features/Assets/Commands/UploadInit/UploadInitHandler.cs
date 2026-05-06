using ELearning.Application.Features.Assets.DTOs;
using System.Net.Http.Headers;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using MediatR;


namespace ELearning.Application.Features.Assets.Commands.UploadInit;


public record UploadInitCommand(string BucketName, string ContentType) : IRequest<Result<SignatureResponse>>;

public class UploadInitHandler : IRequestHandler<UploadInitCommand, Result<SignatureResponse>>
{
    private readonly IStorageService _storageService;
    private readonly ICacheService _cacheService;
    private readonly IIdentityService _identityService;

    public UploadInitHandler(IStorageService storageService, ICacheService cacheService, IIdentityService identityService)
    {
        _storageService = storageService;
        _cacheService = cacheService;
        _identityService = identityService;
    }

    public async Task<Result<SignatureResponse>> Handle(UploadInitCommand request, CancellationToken cancellationToken)
    {
        var signatureRequest = new SignatureRequest
        {
            Bucket = request.BucketName,
            ContentType = request.ContentType,
        };

        var response = await _storageService.GetPresignedPost(signatureRequest);
        return Result<SignatureResponse>.Success(response);
    }
}





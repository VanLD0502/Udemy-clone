using ELearning.Application.Common;
using ELearning.Application.DTOs.Media;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Media.Commands.UploadInit;


public record UploadInitCommand(UploadType UploadType, string ContentType) : IRequest<Result<SignatureResponse>>;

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
            UploadType = request.UploadType,
            ContentType = request.ContentType,
        };

        var response = await _storageService.GetPresignedPost(signatureRequest);

        var userId = _identityService.GetUserId();
        await _cacheService.SetAsync($"upload-owner:{response.Fields["key"]}", userId, TimeSpan.FromHours(1));
        return Result<SignatureResponse>.Success(response);
    }
}
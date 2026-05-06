using ELearning.Application.Features.Assets.DTOs;

using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using MediatR;


namespace ELearning.Application.Features.Assets.Commands.CompleteMultipart;

public record CompleteMultipartCommand(
    string BucketName,
    string ObjectKey,
    string UploadId,
    List<PartETagRequest> Parts
) : IRequest<Result<string>>;


public class CompleteMultipartHandler : IRequestHandler<CompleteMultipartCommand, Result<string>>
{
    private readonly IStorageService _storageService;

    public CompleteMultipartHandler(IStorageService storageService)
    {
        _storageService = storageService;
    }

    public async Task<Result<string>> Handle(CompleteMultipartCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var url = await _storageService.CompleteAsync(request.BucketName, request.UploadId, request.ObjectKey, request.Parts);
            return Result<string>.Success(url);
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"Failed to complete multipart upload: {ex.Message}");
        }
    }
}






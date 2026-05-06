
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Assets.Commands.CreateVideoAsset;

public record CreateVideoAssetCommand(string Key, string Name, string Class = "asset") : IRequest<Result<Asset>>;

public class CreateVideoAssetHandler : IRequestHandler<CreateVideoAssetCommand, Result<Asset>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IStorageService _storageService;
    private readonly IAssetService _assetService;
    private readonly IIdentityService _identityService;

    public CreateVideoAssetHandler(IUnitOfWork unitOfWork, IStorageService storageService, IAssetService mediaService, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _storageService = storageService;
        _assetService = mediaService;
        _identityService = identityService;
    }
    public async Task<Result<Asset>> Handle(CreateVideoAssetCommand request, CancellationToken cancellationToken)
    {
        var asset = await _unitOfWork.Repository<Asset>().FirstOrDefaultAsync(a => a.Key == request.Key);

        if (asset != null)
        {
            return Result<Asset>.Failure("Asset with the same key already exists.");
        }

        var exists = await _storageService.ObjectExistsAsync(BucketNames.VideoBucket, request.Key);
        if (!exists)
        {
            return Result<Asset>.Failure("Uploaded video not found in storage.");
        }
        var newAsset = new Asset
        {
            Key = request.Key,
            Title = request.Name,
            Class = request.Class,
            AssetType = AssetType.Video,
            Status = AssetStatus.Processing,
            UserId = _identityService.GetUserId(),
            CreatedAt = DateTime.UtcNow
        };
        _unitOfWork.Repository<Asset>().Add(newAsset);
        await _unitOfWork.SaveChangesAsync();
        await _assetService.PublishTranscodeMessageAsync(newAsset.Id);
        return Result<Asset>.Success(newAsset, "Upload completed successfully.");
    }
}

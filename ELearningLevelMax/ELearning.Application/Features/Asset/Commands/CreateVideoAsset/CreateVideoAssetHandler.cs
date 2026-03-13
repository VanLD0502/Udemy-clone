
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Media.Commands.CreateVideoAsset;

public record CreateVideoAssetCommand(string Key, string Name) : IRequest<Result<Asset>>;

public class CreateVideoAssetHandler : IRequestHandler<CreateVideoAssetCommand, Result<Asset>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IStorageService _storageService;
    private readonly IMediaService _mediaService;

    public CreateVideoAssetHandler(IUnitOfWork unitOfWork, IStorageService storageService, IMediaService mediaService)
    {
        _unitOfWork = unitOfWork;
        _storageService = storageService;
        _mediaService = mediaService;
    }
    public async Task<Result<Asset>> Handle(CreateVideoAssetCommand request, CancellationToken cancellationToken)
    {
        var asset = await _unitOfWork.Repository<Asset>().FirstOrDefaultAsync(a => a.Key == request.Key);

        if (asset != null)
        {
            return Result<Asset>.Failure("Asset with the same key already exists.");
        }

        var exists = await _storageService.ObjectExistsAsync("videos", request.Key);
        if (!exists)
        {
            return Result<Asset>.Failure("Uploaded video not found in storage.");
        }
        var newAsset = new Asset
        {
            Key = request.Key,
            Title = request.Name,
            AssetType = AssetType.Video,
            Status = AssetStatus.Processing
        };
        _unitOfWork.Repository<Asset>().Add(newAsset);
        await _unitOfWork.SaveChangesAsync();
        await _mediaService.PublishTranscodeMessageAsync(newAsset.Id);

        return Result<Asset>.Success(newAsset, "Upload completed successfully.");
    }
}
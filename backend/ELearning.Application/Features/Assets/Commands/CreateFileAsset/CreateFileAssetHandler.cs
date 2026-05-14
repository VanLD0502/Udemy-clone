

using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Assets.Commands.CreateFileAsset;

public record CreateFileAssetCommand(string Key, string Name) : IRequest<Result<Asset>>;

public class CreateFileAssetHandler : IRequestHandler<CreateFileAssetCommand, Result<Asset>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IJobService _jobService;
    private readonly IStorageService _storageService;
    public CreateFileAssetHandler(IUnitOfWork unitOfWork, IJobService jobService, IStorageService storageService)
    {
        _unitOfWork = unitOfWork;
        _jobService = jobService;
        _storageService = storageService;
    }
    public async Task<Result<Asset>> Handle(CreateFileAssetCommand request, CancellationToken cancellationToken)
    {
        var asset = await _unitOfWork.Repository<Asset>().FirstOrDefaultAsync(a => a.Key == request.Key);

        if (asset != null)
        {
            return Result<Asset>.Failure("Asset with the same key already exists.");
        }

        var exists = await _storageService.ObjectExistsAsync(BucketNames.FileBucket, request.Key);

        if (!exists)
        {
            return Result<Asset>.Failure("Uploaded file not found in storage.");
        }
        var newAsset = new Asset
        {
            Key = request.Key,
            Title = request.Name,
            AssetType = AssetType.File,
            Status = AssetStatus.Processing,
            ThumbnailUrl = ThumbnailAssetNames.FileThumbnail
        };

        _jobService.Enqueue(() => ProcessFileAsync(newAsset));

        // Lưu asset vào database nếu cần thiết
        _unitOfWork.Repository<Asset>().Add(newAsset);
        await _unitOfWork.SaveChangesAsync();

        return await Task.FromResult(Result<Asset>.Success(newAsset, "File asset created successfully."));
    }

    public async Task ProcessFileAsync(Asset asset)
    {
        try
        {
            var metadata = await _storageService.GetFileMetadataAsync(BucketNames.FileBucket, asset.Key);
            asset.ContentSummary = Helper.FormatSize(metadata.Size);
            asset.TimeEstimation = 0;
            asset.Status = AssetStatus.Success;
        }
        catch (Exception ex)
        {
            // Ghi log lỗi nếu có
            asset.ProcessingErrors.Add(ex.Message);
            asset.Status = AssetStatus.Failed;
        }
        finally
        {
            // Cập nhật lại asset trong database
            _unitOfWork.Repository<Asset>().Update(asset);
            await _unitOfWork.SaveChangesAsync();
        }
    }


}


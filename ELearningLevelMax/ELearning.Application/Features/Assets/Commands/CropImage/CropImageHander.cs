using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Assets.Commands.CropImage;

public class CropImageHandler : IRequestHandler<CropImageCommand, Result<string>>
{
    private readonly IAssetService _assetService;
    private readonly IStorageService _storageService;
    private readonly ICacheService _cacheService;

    public CropImageHandler(IAssetService assetService, IStorageService storageService, ICacheService cacheService)
    {
        _assetService = assetService;
        _storageService = storageService;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(CropImageCommand request, CancellationToken cancellationToken)
    {
        string? tempFilePath = null;
        try
        {
            tempFilePath = Path.Combine(Path.GetTempPath(), $"{Guid.NewGuid()}-{Path.GetFileName(request.ImagePath)}");
            await _storageService.DownloadAsync("images", request.ImagePath, tempFilePath);

            await using var inputStream = File.OpenRead(tempFilePath);
            var (Stream, ContentType) = await _assetService.CropImageAsync(inputStream, request.X, request.Y, request.Width, request.Height);

            await _cacheService.RemoveAsync($"upload-owner:{request.ImagePath}");
            var finalName = $"{request.ExpectedPrefix}_{request.ImagePath}";
            await _storageService.UploadAsync("images", finalName, Stream, ContentType);
            return Result<string>.Success(finalName);
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"Lỗi khi crop ảnh: {ex.Message}");
        }
        finally
        {
            if (!string.IsNullOrWhiteSpace(tempFilePath) && File.Exists(tempFilePath))
            {
                File.Delete(tempFilePath);
            }
        }
    }


}


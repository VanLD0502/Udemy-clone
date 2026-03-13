using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Media.Commands.CropImage;

public class CropImageHandler : IRequestHandler<CropImageCommand, Result<string>>
{
    private readonly IMediaService _mediaService;
    private readonly IStorageService _storageService;
    private readonly ICacheService _cacheService;

    public CropImageHandler(IMediaService mediaService, IStorageService storageService, ICacheService cacheService)
    {
        _mediaService = mediaService;
        _storageService = storageService;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(CropImageCommand request, CancellationToken cancellationToken)
    {
        string? tempFilePath = null;

        try
        {
            // var imageName = Path.GetFileNameWithoutExtension(request.ImagePath);
            var exists = await _cacheService.GetAsync<string>($"upload-owner:{request.ImagePath}");
            if (exists == null)
                return Result<string>.Failure("Ảnh không tồn tại hoặc đã hết hạn");

            tempFilePath = Path.Combine(Path.GetTempPath(), $"{Guid.NewGuid()}-{Path.GetFileName(request.ImagePath)}");
            await _storageService.DownloadAsync("images", request.ImagePath, tempFilePath);

            await using var inputStream = File.OpenRead(tempFilePath);
            var (Stream, ContentType) = await _mediaService.CropImageAsync(inputStream, request.X, request.Y, request.Width, request.Height);

            await _cacheService.RemoveAsync($"upload-owner:{request.ImagePath}");
            await _storageService.UploadAsync("images", $"crop_images_{request.ImagePath}", Stream, ContentType);
            return Result<string>.Success($"crop_images_{request.ImagePath}");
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


using ELearning.Application.Common;
using ELearning.Application.Common.Settings;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace ELearning.Application.Features.Users.Commands.UploadAvatar;

public record UploadAvatarCommand(string ImagePath, int X, int Y, int Width, int Height) : IRequest<Result<string>>;

public class UploadAvatarHandler : IRequestHandler<UploadAvatarCommand, Result<string>>
{
    private readonly IStorageService _storageService;
    private readonly IAssetService _assetService;
    private readonly IIdentityService _identityService;
    private readonly UserManager<AppUser> _userManager;
    private readonly S3Settings _s3Setting;
    public UploadAvatarHandler(IStorageService storageService, IAssetService assetService, IIdentityService identityService, UserManager<AppUser> userManager, IOptions<S3Settings> s3Setting)
    {
        _storageService = storageService;
        _assetService = assetService;
        _identityService = identityService;
        _userManager = userManager;
        _s3Setting = s3Setting.Value;
    }
    public async Task<Result<string>> Handle(UploadAvatarCommand request, CancellationToken cancellationToken)
    {

        string? tempFilePath = null;

        var user = await _userManager.FindByIdAsync(_identityService.GetUserId().ToString());
        try
        {
            tempFilePath = Path.Combine(Path.GetTempPath(), $"{Guid.NewGuid()}-{Path.GetFileName(request.ImagePath)}");
            await _storageService.DownloadAsync("avatars", request.ImagePath, tempFilePath);
            await using var inputStream = File.OpenRead(tempFilePath);


            var (Stream, ContentType) = await _assetService.CropImageAsync(inputStream, request.X, request.Y, request.Width, request.Height);
            var finalName = $"{_identityService.GetUserId()}_avatar";
            await _storageService.UploadAsync("avatars", finalName, Stream, ContentType);

            user!.AvatarUrl = $"{_s3Setting.BaseUrl}/avatars/{finalName}";
            await _userManager.UpdateAsync(user);
            return Result<string>.Success(user.AvatarUrl);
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




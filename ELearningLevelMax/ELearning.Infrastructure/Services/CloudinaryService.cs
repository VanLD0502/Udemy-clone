using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using ELearning.Application.Common.Settings;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Common;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
namespace ELearning.Infrastructure.Services;

public class MediaService : IMediaService
{
    private readonly Cloudinary _cloudinary;
    private readonly CloudinaryOptions _options;
    private readonly IUnitOfWork _unitOfWork;
    public MediaService(IOptions<CloudinaryOptions> options, IUnitOfWork unitOfWork)
    {
        _options = options.Value;
        _unitOfWork = unitOfWork;
        var accessKey = new Account(
            _options.CloudName,
            _options.ApiKey,
            _options.ApiSecret
        );

        _cloudinary = new Cloudinary(accessKey);
    }

    public async Task<ImageUploadResult> UploadTmpImageAsync(IFormFile file, string folder = "avatars")
    {
        if (file == null || file.Length == 0)
        {
            throw new ArgumentException("File is null or empty");
        }

        await using var stream = file.OpenReadStream();
        var uploadParams = new ImageUploadParams
        {
            File = new FileDescription(file.FileName, stream),
            Folder = folder,
            Transformation = new Transformation().Width(500).Height(500).Crop("fill").Gravity("face"),
            Overwrite = true,
            UniqueFilename = true
        };
        var result = await _cloudinary.UploadAsync(uploadParams);
        return result;
    }

    // public async Task<Media> UploadImageAsync(IFormFile file, string folder = "images")
    // {
    //     if (file == null || file.Length == 0)
    //     {
    //         throw new ArgumentException("File is null or empty");
    //     }

    //     await using var stream = file.OpenReadStream();
    //     var uploadParams = new ImageUploadParams
    //     {
    //         File = new FileDescription(file.FileName, stream),
    //         Folder = folder,
    //         Overwrite = true,
    //         UniqueFilename = true
    //     };
    //     var result = await _cloudinary.UploadAsync(uploadParams);

    //     var media = new Media
    //     {
    //         Url = result.SecureUrl.ToString(),
    //         PublicId = result.PublicId,
    //         ContentType = file.ContentType
    //     };
    //     _unitOfWork.MediaRepository.Add(media);
    //     await _unitOfWork.SaveChangesAsync();
    //     return media;
    // }





    // public async Task<Media> UploadVideoAsync(IFormFile file, string folder = "videos")
    // {
    //     if (file == null || file.Length == 0)
    //     {
    //         throw new ArgumentException("File is null or empty");
    //     }

    //     await using var stream = file.OpenReadStream();
    //     var uploadParams = new VideoUploadParams
    //     {
    //         File = new FileDescription(file.FileName, stream),
    //         Folder = folder,
    //         Overwrite = true,
    //         UniqueFilename = true
    //     };
    //     var result = await _cloudinary.UploadAsync(uploadParams);

    //     var media = new Media
    //     {
    //         Url = result.SecureUrl.ToString(),
    //         PublicId = result.PublicId,
    //         ContentType = file.ContentType
    //     };
    //     _context.Medias.Add(media);
    //     await _context.SaveChangesAsync();
    //     return media;
    // }

    // public async Task<Media> UploadRawFileAsync(IFormFile file, string folder = "files")
    // {
    //     if (file == null || file.Length == 0)
    //     {
    //         throw new ArgumentException("File is null or empty");
    //     }

    //     await using var stream = file.OpenReadStream();
    //     var uploadParams = new RawUploadParams
    //     {
    //         File = new FileDescription(file.FileName, stream),
    //         Folder = folder,
    //         Overwrite = true,
    //         UniqueFilename = true
    //     };
    //     var result = await _cloudinary.UploadAsync(uploadParams);
    //     var media = new Media
    //     {
    //         Url = result.SecureUrl.ToString(),
    //         PublicId = result.PublicId,
    //         ContentType = file.ContentType
    //     };
    //     _context.Medias.Add(media);
    //     await _context.SaveChangesAsync();
    //     return media;
    // }

    public async Task<DeletionResult> DestroyAsync(string publicId)
    {
        if (string.IsNullOrEmpty(publicId))
        {
            throw new ArgumentException("Public ID is null or empty");
        }

        var destroyParams = new DeletionParams(publicId);
        return await _cloudinary.DestroyAsync(destroyParams);
    }

    public async Task<Media> UploadMediaAsync(IFormFile file, MediaType type, string ownerId)
    {
        if (file == null || file.Length == 0) throw new ArgumentException("File trống");

        await using var stream = file.OpenReadStream();
        RawUploadResult result;

        // 1. Phân loại Params dựa trên MediaType
        var folder = type.ToString().ToLower() + "s"; // ví dụ: videos, images

        switch (type)
        {
            case MediaType.Video:
                var vParams = new VideoUploadParams
                {
                    File = new FileDescription(file.FileName, stream),
                    Folder = folder,
                    UniqueFilename = true
                };
                result = await _cloudinary.UploadAsync(vParams);
                break;

            case MediaType.Image:
                var iParams = new ImageUploadParams
                {
                    File = new FileDescription(file.FileName, stream),
                    Folder = folder,
                    UniqueFilename = true
                };
                result = await _cloudinary.UploadAsync(iParams);
                break;

            default: // Raw/File
                var rParams = new RawUploadParams
                {
                    File = new FileDescription(file.FileName, stream),
                    Folder = folder,
                    UniqueFilename = true
                };
                result = await _cloudinary.UploadAsync(rParams);
                break;
        }

        if (result.Error != null) throw new Exception(result.Error.Message);

        // 2. Tạo đối tượng Media với đầy đủ Metadata
        var media = new Media
        {
            Url = result.SecureUrl.ToString(),
            PublicId = result.PublicId,
            ContentType = file.ContentType,
            OwnerId = ownerId, // Lưu ai là người upload
            // Ép kiểu để lấy Duration nếu là Video
            Duration = result is VideoUploadResult vResult ? (int)vResult.Duration : null
        };

        // 3. Lưu vào DB
        _unitOfWork.Repository<Media>().Add(media);
        await _unitOfWork.SaveChangesAsync();

        return media;
    }
}
using System.Runtime.CompilerServices;
using Amazon.S3;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using ELearning.Application.Common.Settings;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Contracts;
using ELearning.Domain.Common;
using ELearning.Infrastructure.Commonds;
using ELearning.Infrastructure.Messaging;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats;
using SixLabors.ImageSharp.Processing;
namespace ELearning.Infrastructure.Services;

public class MediaService : IMediaService
{
    private readonly Cloudinary _cloudinary;
    private readonly CloudinaryOptions _options;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAmazonS3 _amazonS3;
    private readonly MessagePublisher _publisher;
    //Config
    private readonly string _videoBucket;
    private readonly string _imageBucket;
    public MediaService(IOptions<CloudinaryOptions> options, IUnitOfWork unitOfWork, MessagePublisher publisher, IAmazonS3 amazonS3, IConfiguration configuration)
    {
        _options = options.Value;
        _unitOfWork = unitOfWork;
        _publisher = publisher;
        _amazonS3 = amazonS3;
        var accessKey = new Account(
            _options.CloudName,
            _options.ApiKey,
            _options.ApiSecret
        );

        _cloudinary = new Cloudinary(accessKey);


        _videoBucket = configuration["S3:VideoBucket"]!;
        _imageBucket = configuration["S3:ImageBucket"]!;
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
            Transformation = new Transformation().Width(820).Height(500).Crop("fill").Gravity("face"),
            Overwrite = true,
            UniqueFilename = true
        };
        var result = await _cloudinary.UploadAsync(uploadParams);
        return result;
    }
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

    public async Task PublishTranscodeMessageAsync(long VideoId)
    {
        var message = new TranscodeMessage(VideoId);
        await _publisher.PublishAsync(QueueNames.TranscodeVideoQueue, message);
    }

    public async Task<(MemoryStream Stream, string ContentType)> CropImageAsync(
    Stream inputStream,
    int x,
    int y,
    int width,
    int height)
    {
        // Buffer stream so format detection and decode can read from the beginning.
        await using var source = new MemoryStream();
        await inputStream.CopyToAsync(source);
        source.Position = 0;

        IImageFormat? format = await Image.DetectFormatAsync(source);
        source.Position = 0;
        using var image = await Image.LoadAsync(source);

        // Validate crop
        if (x < 0 || y < 0 ||
            width <= 0 || height <= 0 ||
            x + width > image.Width ||
            y + height > image.Height)
        {
            throw new Exception("Invalid crop area");
        }

        // Crop
        image.Mutate(ctx => ctx.Crop(new Rectangle(x, y, width, height)));

        var output = new MemoryStream();
        if (format != null)
            await image.SaveAsync(output, format);
        else
            await image.SaveAsJpegAsync(output);

        output.Position = 0;
        var contentType = format?.DefaultMimeType ?? "image/jpeg";
        return (output, contentType);
    }
}
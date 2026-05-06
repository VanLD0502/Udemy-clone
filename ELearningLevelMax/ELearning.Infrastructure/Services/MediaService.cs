using Amazon.S3;
using ELearning.Application.Common.Settings;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Contracts;
using ELearning.Infrastructure.Commonds;
using ELearning.Infrastructure.Messaging;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats;
using SixLabors.ImageSharp.Processing;
namespace ELearning.Infrastructure.Services;

public class AssetService : IAssetService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAmazonS3 _amazonS3;
    private readonly MessagePublisher _publisher;
    //Config
    private readonly string _videoBucket;
    private readonly string _imageBucket;
    public AssetService(IOptions<CloudinaryOptions> options, IUnitOfWork unitOfWork, MessagePublisher publisher, IAmazonS3 amazonS3, IConfiguration configuration)
    {
        _unitOfWork = unitOfWork;
        _publisher = publisher;
        _amazonS3 = amazonS3;

        _videoBucket = configuration["S3:VideoBucket"]!;
        _imageBucket = configuration["S3:ImageBucket"]!;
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

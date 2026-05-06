
using CloudinaryDotNet.Actions;
using ELearning.Domain.Common;
using Microsoft.AspNetCore.Http;

namespace ELearning.Application.Interfaces;

public interface IAssetService
{
    // public Task<ImageUploadResult> UploadTmpImageAsync(IFormFile file, string folder = "avatars");
    // public Task<Media> UploadMediaAsync(IFormFile file, MediaType type, string ownerId);

    public Task PublishTranscodeMessageAsync(long VideoId);
    public Task<(MemoryStream Stream, string ContentType)> CropImageAsync(Stream inputStream, int x, int y, int width, int height);
}

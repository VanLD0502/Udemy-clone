
using CloudinaryDotNet.Actions;
using ELearning.Domain.Common;
using Microsoft.AspNetCore.Http;

namespace ELearning.Application.Interfaces;

public interface IMediaService
{
    public Task<ImageUploadResult> UploadTmpImageAsync(IFormFile file, string folder = "avatars");
    public Task<Media> UploadMediaAsync(IFormFile file, MediaType type, string ownerId);
}
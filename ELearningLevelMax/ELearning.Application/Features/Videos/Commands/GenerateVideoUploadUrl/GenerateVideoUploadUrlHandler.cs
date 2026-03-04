using MediatR;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using CloudinaryDotNet.Actions;

namespace ELearning.Application.Features.Videos.Commands.GenerateUploadUrl;

public class GenerateUploadUrlCommandHandler
    : IRequestHandler<GenerateUploadUrlCommand, GenerateVideoUploadUrlResponse>
{
    private readonly IStorageService _storageService;
    private readonly IIdentityService _currentUser;
    private readonly IUnitOfWork _unitOfWork;

    public GenerateUploadUrlCommandHandler(
        IStorageService storageService,
        IIdentityService currentUser,
        IUnitOfWork unitOfWork)
    {
        _storageService = storageService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
    }

    public async Task<GenerateVideoUploadUrlResponse> Handle(
    GenerateUploadUrlCommand request,
    CancellationToken cancellationToken)
    {
        var userId = _currentUser.GetUserId();

        var videoId = Guid.NewGuid();

        var key = $"videos/{videoId}/original/original.mp4";

        var uploadUrl = await _storageService
            .GeneratePresignedUploadUrlAsync(
                bucket: "elearning-videos",
                key: key,
                contentType: request.ContentType,
                expiresMinutes: 10);

        _unitOfWork.Repository<CourseVideo>().Add(new CourseVideo
        {
            Id = videoId,
            UserId = userId,
            S3Key = key,
            Status = VideoStatus.Uploading,
            Title = $"Video {videoId}"
        });

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return new GenerateVideoUploadUrlResponse
        {
            UploadUrl = uploadUrl,
            S3Key = key,
            VideoId = videoId
        };
    }
}

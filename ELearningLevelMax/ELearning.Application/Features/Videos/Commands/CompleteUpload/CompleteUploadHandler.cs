using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Videos.Commands.CompleteUpload;


public class CompleteUploadHandler : IRequestHandler<CompleteUploadCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IStorageService _storageService;

    private readonly IMessagePublisher _messagePublisher;

    public CompleteUploadHandler(IUnitOfWork unitOfWork, IStorageService storageService, IMessagePublisher messagePublisher)
    {
        _unitOfWork = unitOfWork;
        _messagePublisher = messagePublisher;
        _storageService = storageService;
    }

    public async Task<Result<string>> Handle(CompleteUploadCommand request, CancellationToken cancellationToken)
    {
        var videoRepository = _unitOfWork.Repository<CourseVideo>();
        var video = await videoRepository.GetByIdAsync(request.VideoId);

        if (video == null)
        {
            return Result<string>.Failure("Video not found.");
        }

        var key = video.S3Key;

        var exists = await _storageService.ObjectExistsAsync("elearning-videos", key);

        if (!exists)
        {
            return Result<string>.Failure("Uploaded video not found in storage.");
        }

        if (exists && video.Status != VideoStatus.Uploading)
        {
            return Result<string>.Failure("Video is not in uploading state.");
        }

        video.Status = VideoStatus.Processing;
        await _unitOfWork.SaveChangesAsync();
        await _messagePublisher.PublishVideoProcessingAsync(video.Id, cancellationToken);

        return Result<string>.Success(video.S3Key, "Upload completed successfully.");
    }
}
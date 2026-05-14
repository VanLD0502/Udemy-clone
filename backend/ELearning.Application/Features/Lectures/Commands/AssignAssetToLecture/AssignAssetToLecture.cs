
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Lectures.Commands.AssignAssetToLecture;

public record AssignAssetToLectureCommand(long CourseId, long LectureId, long AssetId) : IRequest<Result<string>>;


public class AssignAssetToLectureHandler : IRequestHandler<AssignAssetToLectureCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public AssignAssetToLectureHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<string>> Handle(AssignAssetToLectureCommand request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
        if (course is null) return Result<string>.Failure("Course not found.");
        if (course.IsCurriculumSealed()) return Result<string>.Failure("Giáo trình đã bị phong ấn, không thể thay đổi tài liệu bài học.");

        var lecture = await _unitOfWork.Repository<Lecture>().GetByIdAsync(request.LectureId);
        if (lecture is null) return Result<string>.Failure("Lecture not found.");


        var asset = await _unitOfWork.Repository<Asset>().FirstOrDefaultAsync(a => a.Id == request.AssetId && a.UserId == _identityService.GetUserId());
        if (asset is null) return Result<string>.Failure("Asset not found | Unauthorized.");

        // Unassign old assets before assigning the new one
        var oldAssset = await _unitOfWork.Repository<Asset>().FirstOrDefaultAsync(a => a.LectureId == request.LectureId && a.Id != request.AssetId);
        if (oldAssset is not null)
        {
            oldAssset.LectureId = null;
            _unitOfWork.Repository<Asset>().Update(oldAssset);
        }

        long oldDuration = lecture.Duration;

        asset.LectureId = lecture.Id;
        _unitOfWork.Repository<Asset>().Update(asset);
        lecture.Duration = asset.TimeEstimation;

        course.VideoLength = course.VideoLength - oldDuration + asset.TimeEstimation;

        _unitOfWork.Repository<Lecture>().Update(lecture);
        _unitOfWork.Repository<Course>().Update(course);
        await _unitOfWork.SaveChangesAsync();

        return Result<string>.Success("Asset assigned and course duration updated.");
    }
}



using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

public record AssignAssetToLecture(Guid CourseId, Guid LectureId, Guid AssetId) : IRequest<Result<string>>;


public class AssignAssetToLectureHandler : IRequestHandler<AssignAssetToLecture, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public AssignAssetToLectureHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(AssignAssetToLecture request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
        if (course is null) return Result<string>.Failure("Course not found.");

        var lecture = await _unitOfWork.Repository<Lecture>().GetByIdAsync(request.LectureId);
        if (lecture is null) return Result<string>.Failure("Lecture not found.");


        var asset = await _unitOfWork.Repository<Asset>().GetByIdAsync(request.AssetId);
        if (asset is null) return Result<string>.Failure("Asset not found.");

        long oldDuration = lecture.Duration;

        lecture.AssetId = asset.Id;
        lecture.Duration = asset.TimeEstimation;

        course.VideoLength = course.VideoLength - oldDuration + asset.TimeEstimation;

        _unitOfWork.Repository<Lecture>().Update(lecture);
        _unitOfWork.Repository<Course>().Update(course);
        await _unitOfWork.SaveChangesAsync();

        return Result<string>.Success("Asset assigned and course duration updated.");
    }
}
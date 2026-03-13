
using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

public record AssignAssetToLesson(Guid CourseId, Guid LessonId, Guid AssetId) : IRequest<Result<string>>;


public class AssignAssetToLessonHandler : IRequestHandler<AssignAssetToLesson, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public AssignAssetToLessonHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(AssignAssetToLesson request, CancellationToken cancellationToken)
    {
        var lesson = await _unitOfWork.Repository<Lesson>().GetByIdAsync(request.LessonId);
        if (lesson is null)
            return Result<string>.Failure("Lesson not found.");

        var asset = await _unitOfWork.Repository<Asset>().GetByIdAsync(request.AssetId);
        if (asset is null)
            return Result<string>.Failure("Asset not found.");

        var draft = await _unitOfWork.Repository<CourseDraft>().FirstOrDefaultAsync(d => d.CourseId == request.CourseId);
        if (draft is null)
            return Result<string>.Failure("Course draft not found.");

        var courseDto = CourseHelper.GetCourseDtoFromDraft(draft);
        await _unitOfWork.SaveChangesAsync();

        return Result<string>.Success("Asset assigned to lesson successfully.");
    }
}
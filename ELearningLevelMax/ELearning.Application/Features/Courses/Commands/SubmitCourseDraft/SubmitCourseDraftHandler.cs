

using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
namespace ELearning.Application.Features.Courses.Commands.SubmitCourseDraft;

public record SubmitCourseDraftCommand(Guid CourseId) : IRequest<Result<string>>;


public class PublishCourseDraftHandler : IRequestHandler<SubmitCourseDraftCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public PublishCourseDraftHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<string>> Handle(SubmitCourseDraftCommand request, CancellationToken cancellationToken)
    {
        // For simplicity, we just change the status of the draft to "Submitted"
        var draft = await _unitOfWork.Repository<CourseDraft>()
            .FirstOrDefaultAsync(d => d.CourseId == request.CourseId);

        if (draft == null)
        {
            return Result<string>.Failure("Course draft not found.");
        }

        if (draft.Status != CourseDraftStatus.Draft && draft.Status != CourseDraftStatus.Rejected)
        {
            return Result<string>.Failure("Only drafts in 'Draft' and 'Rejected' status can be submitted.");
        }

        draft.Status = CourseDraftStatus.PendingReview;
        draft.UpdatedAt = DateTime.UtcNow;

        // Create a new CourseReview entry
        var review = new CourseReview
        {
            CourseDraftId = draft.Id,
            Status = ReviewStatus.Pending,
            CreatedAt = DateTime.UtcNow,
            CourseDraftContent = draft.ContentJson
        };
        _unitOfWork.Repository<CourseReview>().Add(review);
        await _unitOfWork.SaveChangesAsync();
        return Result<string>.Success("Course submitted for review successfully.");
    }
}

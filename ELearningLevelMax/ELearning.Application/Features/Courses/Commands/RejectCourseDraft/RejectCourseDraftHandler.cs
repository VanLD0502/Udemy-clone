using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.RejectCourseDraft;


public record RejectCourseDraftCommand(Guid CourseDraftId) : IRequest<Result<string>>;
public class RejectCourseDraftHandler : IRequestHandler<RejectCourseDraftCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public RejectCourseDraftHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(RejectCourseDraftCommand request, CancellationToken cancellationToken)
    {
        var draft = await _unitOfWork.Repository<CourseDraft>()
            .GetByIdAsync(request.CourseDraftId);
        var review = await _unitOfWork.Repository<CourseReview>()
            .FirstOrDefaultAsync(r => r.CourseDraftId == request.CourseDraftId,
                                 orderBy: q => q.OrderByDescending(r => r.CreatedAt));
        if (review == null) return Result<string>.Failure("Course review not found.");
        if (draft == null) return Result<string>.Failure("Course draft not found.");

        var reviewErrors = await _unitOfWork.Repository<ReviewError>()
            .GetAllAsync(e => e.CourseReviewId == review.Id);

        if (reviewErrors.Count == 0)
        {
            return Result<string>.Failure("No review errors provided. Please provide at least one error to reject the course draft.");
        }

        draft.Status = CourseDraftStatus.Rejected;
        review.Status = ReviewStatus.Rejected;
        _unitOfWork.Repository<CourseDraft>().Update(draft);
        _unitOfWork.Repository<CourseReview>().Update(review);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<string>.Success("Course draft rejected successfully.");
    }
}
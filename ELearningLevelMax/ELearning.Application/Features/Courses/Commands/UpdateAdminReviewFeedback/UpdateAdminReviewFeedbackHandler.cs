using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateAdminReviewFeedback;

public record UpdateAdminReviewFeedbackCommand(long CourseId, string FeedbackJson) : IRequest<Result<string>>;

public class UpdateAdminReviewFeedbackHandler : IRequestHandler<UpdateAdminReviewFeedbackCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public UpdateAdminReviewFeedbackHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(UpdateAdminReviewFeedbackCommand request, CancellationToken cancellationToken)
    {
        var activeReview = await _unitOfWork.Repository<CourseReview>().FirstOrDefaultAsync(
            r => r.CourseId == request.CourseId && r.Status == ReviewStatus.Reviewing,
            q => q.OrderByDescending(r => r.CreatedAt));

        if (activeReview == null)
        {
            return Result<string>.Failure("No active review session found.", StatusCode.NotFound);
        }

        activeReview.ReviewFeedback = request.FeedbackJson;
        activeReview.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<string>.Success("Feedback draft saved successfully.");
    }
}


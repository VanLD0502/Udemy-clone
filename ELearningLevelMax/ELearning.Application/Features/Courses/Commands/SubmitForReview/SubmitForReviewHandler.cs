

using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

public record SubmitForReviewCommand(long CourseId) : IRequest<Result<string>>;

public class SubmitForReviewHandler : IRequestHandler<SubmitForReviewCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public SubmitForReviewHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(SubmitForReviewCommand request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>()
            .FirstOrDefaultAsync(cd => cd.Id == request.CourseId);

        if (course == null) return Result<string>.Failure("Course not found.");

        if (course.Status != CourseStatus.Draft && course.Status != CourseStatus.Rejected)
            return Result<string>.Failure("Only courses in 'Draft' or 'Rejected' status can be submitted for review.");

        course.Status = CourseStatus.PendingReview;
        course.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<string>.Success("Course submitted for review successfully.");
    }
}
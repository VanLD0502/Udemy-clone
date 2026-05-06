using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.RejectCourse;


public record RejectCourseCommand(long CourseId, string Feedback) : IRequest<Result<string>>;
public class RejectCourseHandler : IRequestHandler<RejectCourseCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public RejectCourseHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(RejectCourseCommand request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>()
            .FirstOrDefaultAsync(cd => cd.Id == request.CourseId);
        if (course == null) return Result<string>.Failure("Course not found.");

        course.Status = CourseStatus.Rejected;
        course.ReviewFeedback = request.Feedback;
        course.UpdatedAt = DateTime.UtcNow;

        var activeReview = await _unitOfWork.Repository<CourseReview>()
            .FirstOrDefaultAsync(r => r.CourseId == request.CourseId && r.Status == ReviewStatus.Reviewing, q => q.OrderByDescending(x => x.UpdatedAt));
        if (activeReview != null)
        {
            activeReview.Status = ReviewStatus.Rejected;
            activeReview.ReviewFeedback = request.Feedback;
            activeReview.UpdatedAt = DateTime.UtcNow;
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<string>.Success("Course draft rejected successfully.");
    }
}

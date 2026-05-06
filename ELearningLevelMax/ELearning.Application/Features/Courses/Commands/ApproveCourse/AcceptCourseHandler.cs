

using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.ApproveCourse;

public record AppceptCourseCommand(long CourseId) : IRequest<Result<string>>;

public class ApproveCourseHandler : IRequestHandler<AppceptCourseCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public ApproveCourseHandler(IUnitOfWork unitOfWork, IMediator mediator)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(AppceptCourseCommand request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>()
            .FirstOrDefaultAsync(cd => cd.Id == request.CourseId);

        if (course == null) return Result<string>.Failure("Course not found.");

        if (course.Status != CourseStatus.Reviewing)
            return Result<string>.Failure("Only courses in 'Reviewing' status can be approved.");

        course.Status = CourseStatus.Published;
        course.ReviewFeedback = string.Empty;
        course.UpdatedAt = DateTime.UtcNow;

        var activeReview = await _unitOfWork.Repository<CourseReview>()
            .FirstOrDefaultAsync(r => r.CourseId == request.CourseId && r.Status == ReviewStatus.Reviewing, q => q.OrderByDescending(x => x.UpdatedAt));
        if (activeReview != null)
        {
            activeReview.Status = ReviewStatus.Accepted;
            activeReview.UpdatedAt = DateTime.UtcNow;
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<string>.Success("Course approved successfully.");
    }
}

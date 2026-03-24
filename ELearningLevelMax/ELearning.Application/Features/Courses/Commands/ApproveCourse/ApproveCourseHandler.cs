

using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.ApproveCourse;

public record ApproveCourseCommand(long CourseId) : IRequest<Result<string>>;

public class ApproveCourseHandler : IRequestHandler<ApproveCourseCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public ApproveCourseHandler(IUnitOfWork unitOfWork, IMediator mediator)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(ApproveCourseCommand request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>()
            .FirstOrDefaultAsync(cd => cd.Id == request.CourseId);

        if (course == null) return Result<string>.Failure("Course not found.");

        if (course.Status != CourseStatus.PendingReview)
            return Result<string>.Failure("Only courses in 'PendingReview' status can be approved.");

        course.Status = CourseStatus.Published;
        course.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<string>.Success("Course approved successfully.");
    }
}
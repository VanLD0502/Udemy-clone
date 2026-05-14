using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.CancelSubmission;

public record CancelSubmissionCommand(long CourseId) : IRequest<Result<string>>;

public class CancelSubmissionHandler : IRequestHandler<CancelSubmissionCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public CancelSubmissionHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<string>> Handle(CancelSubmissionCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();
        var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == request.CourseId);

        if (course == null)
        {
            return Result<string>.Failure("Course not found.");
        }

        if (course.InstructorId != userId)
        {
            return Result<string>.Failure("You are not authorized to cancel this course submission.", StatusCode.Unauthorized);
        }

        if (course.Status != CourseStatus.PendingReview)
        {
            return Result<string>.Failure("Only courses in 'Pending Review' status can be canceled.");
        }

        course.Status = CourseStatus.Draft;
        course.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<string>.Success("Course submission canceled successfully. The course is now in 'Draft' mode.");
    }
}


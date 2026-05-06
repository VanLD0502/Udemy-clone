using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Courses.Commands.SubmitForReview;

public record SubmitForReviewCommand(long CourseId) : IRequest<Result<string>>;

public class SubmitForReviewHandler : IRequestHandler<SubmitForReviewCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly UserManager<AppUser> _userManager;

    public SubmitForReviewHandler(IUnitOfWork unitOfWork, UserManager<AppUser> userManager)
    {
        _unitOfWork = unitOfWork;
        _userManager = userManager;
    }

    public async Task<Result<string>> Handle(SubmitForReviewCommand request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>()
            .FirstOrDefaultAsync(cd => cd.Id == request.CourseId);

        if (course == null) return Result<string>.Failure("Course not found.");

        if (course.Status != CourseStatus.Draft && course.Status != CourseStatus.Rejected)
            return Result<string>.Failure("Only courses in 'Draft' or 'Rejected' status can be submitted for review.");

        // Guard 1: Profile completeness (FullName, HeadLine)
        var instructor = await _userManager.FindByIdAsync(course.InstructorId.ToString());
        if (instructor == null || string.IsNullOrWhiteSpace(instructor.FullName) || string.IsNullOrWhiteSpace(instructor.HeadLine))
        {
            return Result<string>.Failure("INCOMPLETE_PROFILE");
        }

        // Guard 2: Payment method existence
        var hasPaymentMethod = await _unitOfWork.Repository<InstructorPaymentMethod>()
            .AnyAsync(b => b.InstructorId == course.InstructorId);
        
        if (!hasPaymentMethod)
        {
            return Result<string>.Failure("MISSING_PAYMENT_METHOD");
        }

        course.Status = CourseStatus.PendingReview;
        course.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<string>.Success("Course submitted for review successfully.");
    }
}

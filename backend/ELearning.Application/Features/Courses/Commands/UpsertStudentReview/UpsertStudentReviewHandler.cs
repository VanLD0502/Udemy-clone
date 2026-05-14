using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using System.ComponentModel.DataAnnotations;

namespace ELearning.Application.Features.Courses.Commands.UpsertStudentReview;

public record UpsertStudentReviewCommand(
    long CourseId,
    int Rating,
    string Comment
) : IRequest<Result<long>>;

public class UpsertStudentReviewHandler : IRequestHandler<UpsertStudentReviewCommand, Result<long>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public UpsertStudentReviewHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<long>> Handle(UpsertStudentReviewCommand request, CancellationToken cancellationToken)
    {
        var studentId = _identityService.GetUserId();

        // 1. Check if the course exists
        var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId, cancellationToken);
        if (course == null)
        {
            return Result<long>.Failure("Course not found");
        }

        // 2. Check if the student is enrolled in the course
        var isEnrolled = await _unitOfWork.Repository<Enrollment>().AnyAsync(e => 
            e.CourseId == request.CourseId && 
            e.UserId == studentId, cancellationToken);


        if (!isEnrolled)
        {
            return Result<long>.Failure("Only enrolled students can review this course");
        }

        // 3. Upsert logic
        var existingReview = await _unitOfWork.Repository<StudentReview>().FirstOrDefaultAsync(r => 
            r.CourseId == request.CourseId && 
            r.StudentId == studentId);

        if (existingReview != null)
        {
            existingReview.Rating = request.Rating;
            existingReview.Comment = request.Comment;
            existingReview.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Repository<StudentReview>().Update(existingReview);
        }
        else
        {
            var newReview = new StudentReview
            {
                CourseId = request.CourseId,
                StudentId = studentId,
                Rating = request.Rating,
                Comment = request.Comment,
                CreatedAt = DateTime.UtcNow
            };
            _unitOfWork.Repository<StudentReview>().Add(newReview);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // 4. Recalculate average rating for the course
        var allReviews = await _unitOfWork.Repository<StudentReview>().GetAllAsync(r => r.CourseId == request.CourseId, null, cancellationToken);
        
        if (allReviews.Any())
        {
            course.NumReviews = allReviews.Count;
            course.Rating = Math.Round(allReviews.Average(r => r.Rating), 1);
        }
        else
        {
            course.NumReviews = 0;
            course.Rating = 0;
        }

        _unitOfWork.Repository<Course>().Update(course);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<long>.Success(request.CourseId);
    }
}


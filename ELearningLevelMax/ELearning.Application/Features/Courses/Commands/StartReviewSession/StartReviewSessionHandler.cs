using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Courses.Commands.StartReviewSession;

public record StartReviewSessionCommand(long CourseId) : IRequest<Result<CourseReviewSessionDto>>;

public class StartReviewSessionHandler : IRequestHandler<StartReviewSessionCommand, Result<CourseReviewSessionDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly UserManager<AppUser> _userManager;

    public StartReviewSessionHandler(IUnitOfWork unitOfWork, IIdentityService identityService, UserManager<AppUser> userManager)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _userManager = userManager;
    }

    public async Task<Result<CourseReviewSessionDto>> Handle(StartReviewSessionCommand request, CancellationToken cancellationToken)
    {
        var currentAdminId = _identityService.GetUserId();

        var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == request.CourseId);
        if (course == null)
        {
            return Result<CourseReviewSessionDto>.Failure("Course not found.", StatusCode.NotFound);
        }

        var activeReview = await _unitOfWork.Repository<CourseReview>().FirstOrDefaultAsync(
            r => r.CourseId == request.CourseId && r.Status == ReviewStatus.Reviewing,
            q => q.OrderByDescending(x => x.UpdatedAt));

        if (activeReview == null)
        {
            activeReview = new CourseReview
            {
                CourseId = request.CourseId,
                ReviewerId = currentAdminId,
                Status = ReviewStatus.Reviewing,
                LockedAt = DateTime.UtcNow
            };
            _unitOfWork.Repository<CourseReview>().Add(activeReview);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }
        else if (activeReview.ReviewerId == currentAdminId)
        {
            activeReview.LockedAt ??= DateTime.UtcNow;
            activeReview.UpdatedAt = DateTime.UtcNow;
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }

        var reviewerId = activeReview.ReviewerId;
        var reviewer = reviewerId.HasValue
            ? await _userManager.FindByIdAsync(reviewerId.Value.ToString())
            : null;

        return Result<CourseReviewSessionDto>.Success(new CourseReviewSessionDto
        {
            CourseId = request.CourseId,
            IsReviewing = true,
            IsCurrentAdminReviewer = reviewerId == currentAdminId,
            ReviewingAdminId = reviewerId,
            ReviewingAdminName = !string.IsNullOrWhiteSpace(reviewer?.FullName) ? reviewer!.FullName : reviewer?.UserName,
            ReviewingAdminProfileUrl = reviewerId.HasValue ? $"/profile?userId={reviewerId.Value}" : null,
            LockedAt = activeReview.LockedAt ?? activeReview.CreatedAt
        });
    }
}





using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Courses.Queries.GetCourseReviewSession;

public record GetCourseReviewSessionQuery(long CourseId) : IRequest<Result<CourseReviewSessionDto>>;

public class GetCourseReviewSessionHandler : IRequestHandler<GetCourseReviewSessionQuery, Result<CourseReviewSessionDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly UserManager<AppUser> _userManager;

    public GetCourseReviewSessionHandler(IUnitOfWork unitOfWork, IIdentityService identityService, UserManager<AppUser> userManager)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _userManager = userManager;
    }

    public async Task<Result<CourseReviewSessionDto>> Handle(GetCourseReviewSessionQuery request, CancellationToken cancellationToken)
    {
        var currentAdminId = _identityService.GetUserId();

        var activeReview = await _unitOfWork.Repository<CourseReview>().FirstOrDefaultAsync(
            r => r.CourseId == request.CourseId && r.Status == ReviewStatus.Reviewing,
            q => q.OrderByDescending(x => x.UpdatedAt));

        if (activeReview == null || !activeReview.ReviewerId.HasValue)
        {
            return Result<CourseReviewSessionDto>.Success(new CourseReviewSessionDto
            {
                CourseId = request.CourseId,
                IsReviewing = false,
                IsCurrentAdminReviewer = false
            });
        }

        var reviewerId = activeReview.ReviewerId.Value;
        var reviewer = await _userManager.FindByIdAsync(reviewerId.ToString());
        return Result<CourseReviewSessionDto>.Success(new CourseReviewSessionDto
        {
            CourseId = request.CourseId,
            IsReviewing = true,
            IsCurrentAdminReviewer = reviewerId == currentAdminId,
            ReviewingAdminId = reviewerId,
            ReviewingAdminName = !string.IsNullOrWhiteSpace(reviewer?.FullName) ? reviewer!.FullName : reviewer?.UserName,
            ReviewingAdminProfileUrl = $"/profile?userId={reviewerId}",
            LockedAt = activeReview.LockedAt ?? activeReview.CreatedAt
        });
    }
}





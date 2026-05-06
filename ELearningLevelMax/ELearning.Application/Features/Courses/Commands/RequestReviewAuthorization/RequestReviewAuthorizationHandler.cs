using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Courses.Commands.RequestReviewAuthorization;

public record RequestReviewAuthorizationCommand(long CourseId, string Message) : IRequest<Result<string>>;

public class RequestReviewAuthorizationHandler : IRequestHandler<RequestReviewAuthorizationCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly UserManager<AppUser> _userManager;
    private readonly IReviewNotificationService _reviewNotificationService;

    public RequestReviewAuthorizationHandler(
        IUnitOfWork unitOfWork,
        IIdentityService identityService,
        UserManager<AppUser> userManager,
        IReviewNotificationService reviewNotificationService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _userManager = userManager;
        _reviewNotificationService = reviewNotificationService;
    }

    public async Task<Result<string>> Handle(RequestReviewAuthorizationCommand request, CancellationToken cancellationToken)
    {
        var requesterId = _identityService.GetUserId();

        var activeReview = await _unitOfWork.Repository<CourseReview>().FirstOrDefaultAsync(
            r => r.CourseId == request.CourseId && r.Status == ReviewStatus.Reviewing,
            q => q.OrderByDescending(x => x.UpdatedAt));

        if (activeReview == null || !activeReview.ReviewerId.HasValue)
        {
            return Result<string>.Failure("Course is not in reviewing session.", StatusCode.BadRequest);
        }

        if (activeReview.ReviewerId.Value == requesterId)
        {
            return Result<string>.Failure("You are already the current reviewer.", StatusCode.BadRequest);
        }

        activeReview.RequestedByReviewerId = requesterId;
        activeReview.RequestMessage = request.Message;
        activeReview.RequestedAt = DateTime.UtcNow;
        activeReview.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var requester = await _userManager.FindByIdAsync(requesterId.ToString());
        await _reviewNotificationService.NotifyReviewAuthorizationRequestAsync(
            activeReview.ReviewerId.Value,
            new ReviewAuthorizationNotificationDto
            {
                CourseId = request.CourseId,
                RequesterAdminId = requesterId,
                RequesterAdminName = !string.IsNullOrWhiteSpace(requester?.FullName) ? requester!.FullName : requester?.UserName ?? $"Admin {requesterId}",
                Message = request.Message
            },
            cancellationToken);

        return Result<string>.Success("Authorization request sent.");
    }
}





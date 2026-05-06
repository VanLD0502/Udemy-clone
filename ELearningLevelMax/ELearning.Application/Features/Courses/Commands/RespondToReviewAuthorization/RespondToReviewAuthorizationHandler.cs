using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.RespondToReviewAuthorization;

public record RespondToReviewAuthorizationCommand(long CourseId, bool Accept) : IRequest<Result<string>>;

public class RespondToReviewAuthorizationHandler : IRequestHandler<RespondToReviewAuthorizationCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IReviewNotificationService _reviewNotificationService;

    public RespondToReviewAuthorizationHandler(
        IUnitOfWork unitOfWork,
        IIdentityService identityService,
        IReviewNotificationService reviewNotificationService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _reviewNotificationService = reviewNotificationService;
    }

    public async Task<Result<string>> Handle(RespondToReviewAuthorizationCommand request, CancellationToken cancellationToken)
    {
        var currentAdminId = _identityService.GetUserId();

        var activeReview = await _unitOfWork.Repository<CourseReview>().FirstOrDefaultAsync(
            r => r.CourseId == request.CourseId && r.ReviewerId == currentAdminId && r.Status == ReviewStatus.Reviewing);

        if (activeReview == null)
        {
            return Result<string>.Failure("Review session not found or you are not the current reviewer.", StatusCode.BadRequest);
        }

        if (!activeReview.RequestedByReviewerId.HasValue)
        {
            return Result<string>.Failure("No pending authorization request for this course.", StatusCode.BadRequest);
        }

        long requesterId = activeReview.RequestedByReviewerId.Value;

        if (request.Accept)
        {
            // Transfer the session
            activeReview.ReviewerId = requesterId;
            activeReview.LockedAt = DateTime.UtcNow; // Reset lock time
        }

        // Clear request fields
        activeReview.RequestedByReviewerId = null;
        activeReview.RequestMessage = null;
        activeReview.RequestedAt = null;
        activeReview.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Notify the requester about the result
        await _reviewNotificationService.NotifyReviewAuthorizationResponseAsync(
            requesterId,
            new ReviewAuthorizationResponseDto
            {
                CourseId = request.CourseId,
                Accepted = request.Accept,
                Message = request.Accept ? "Your authorization request was accepted." : "Your authorization request was rejected."
            },
            cancellationToken);

        return Result<string>.Success(request.Accept ? "Authorization accepted." : "Authorization rejected.");
    }
}





using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Discussions.Commands.ToggleFollow;

public class ToggleFollowCommand : IRequest<Result<bool>>
{
    public long DiscussionId { get; set; }
}

public class ToggleFollowCommandHandler : IRequestHandler<ToggleFollowCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public ToggleFollowCommandHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<bool>> Handle(ToggleFollowCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var userId = _identityService.GetUserId();
            var discussion = await _unitOfWork.Repository<LectureDiscussion>().FirstOrDefaultAsync(d => d.Id == request.DiscussionId);
            
            if (discussion == null)
                return Result<bool>.Failure("Discussion not found");

            // Can only follow top-level questions
            if (discussion.ParentId != null)
                return Result<bool>.Failure("You can only follow top-level questions, not replies.");

            var follow = await _unitOfWork.Repository<LectureDiscussionFollow>()
                .FirstOrDefaultAsync(f => f.LectureDiscussionId == request.DiscussionId && f.UserId == userId);

            if (follow != null)
            {
                _unitOfWork.Repository<LectureDiscussionFollow>().Remove(follow);
            }
            else
            {
                var newFollow = new LectureDiscussionFollow
                {
                    LectureDiscussionId = request.DiscussionId,
                    UserId = userId
                };
                _unitOfWork.Repository<LectureDiscussionFollow>().Add(newFollow);
            }

            var success = await _unitOfWork.SaveChangesAsync(cancellationToken) > 0;

            return success ? Result<bool>.Success(follow == null) : Result<bool>.Failure("Failed to toggle follow status");
        }
        catch (Exception ex)
        {
            return Result<bool>.Failure($"An error occurred: {ex.Message}");
        }
    }
}

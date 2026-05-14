using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Discussions.Commands.ToggleUpvote;

public class ToggleUpvoteCommand : IRequest<Result<bool>>
{
    public long DiscussionId { get; set; }
}

public class ToggleUpvoteCommandHandler : IRequestHandler<ToggleUpvoteCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public ToggleUpvoteCommandHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<bool>> Handle(ToggleUpvoteCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var userId = _identityService.GetUserId();
            var discussion = await _unitOfWork.Repository<LectureDiscussion>().FirstOrDefaultAsync(d => d.Id == request.DiscussionId);
            
            if (discussion == null)
                return Result<bool>.Failure("Discussion not found");

            var upvote = await _unitOfWork.Repository<LectureDiscussionUpvote>()
                .FirstOrDefaultAsync(u => u.LectureDiscussionId == request.DiscussionId && u.UserId == userId);

            if (upvote != null)
            {
                _unitOfWork.Repository<LectureDiscussionUpvote>().Remove(upvote);
                discussion.UpvoteCount = Math.Max(0, discussion.UpvoteCount - 1);
            }
            else
            {
                var newUpvote = new LectureDiscussionUpvote
                {
                    LectureDiscussionId = request.DiscussionId,
                    UserId = userId
                };
                _unitOfWork.Repository<LectureDiscussionUpvote>().Add(newUpvote);
                discussion.UpvoteCount += 1;
            }

            _unitOfWork.Repository<LectureDiscussion>().Update(discussion);
            var success = await _unitOfWork.SaveChangesAsync(cancellationToken) > 0;

            return success ? Result<bool>.Success(upvote == null) : Result<bool>.Failure("Failed to toggle upvote");
        }
        catch (Exception ex)
        {
            return Result<bool>.Failure($"An error occurred: {ex.Message}");
        }
    }
}

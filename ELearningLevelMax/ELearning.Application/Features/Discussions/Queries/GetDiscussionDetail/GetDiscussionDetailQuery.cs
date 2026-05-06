using ELearning.Application.Common;
using ELearning.Application.Features.Discussions.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Discussions.Queries.GetDiscussionDetail;

public class GetDiscussionDetailQuery : IRequest<Result<DiscussionDetailDto>>
{
    public long CourseId { get; set; }
    public long DiscussionId { get; set; }
}

public class GetDiscussionDetailQueryHandler : IRequestHandler<GetDiscussionDetailQuery, Result<DiscussionDetailDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetDiscussionDetailQueryHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<DiscussionDetailDto>> Handle(GetDiscussionDetailQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var userId = _identityService.GetUserId();

            var includes = new string[] 
            { 
                "User", 
                "Lecture", 
                "Upvotes", 
                "Followers", 
                "Replies.User", 
                "Replies.Upvotes" 
            };

            var discussion = await _unitOfWork.Repository<LectureDiscussion>()
                .FirstOrDefaultAsync(d => d.Id == request.DiscussionId && d.CourseId == request.CourseId, includes);

            if (discussion == null)
            {
                return Result<DiscussionDetailDto>.Failure("Discussion not found.");
            }

            var detailDto = new DiscussionDetailDto
            {
                Id = discussion.Id,
                CourseId = discussion.CourseId,
                LectureId = discussion.LectureId,
                LectureName = discussion.Lecture?.Title,
                UserId = discussion.UserId,
                UserFullName = discussion.User.FullName,
                UserAvatarUrl = discussion.User.AvatarUrl,
                Title = discussion.Title,
                Content = discussion.Content,
                IsInstructorResponse = discussion.IsInstructorResponse,
                UpvoteCount = discussion.UpvoteCount,
                ReplyCount = discussion.Replies.Count,
                CreatedAt = discussion.CreatedAt ?? DateTime.UtcNow,
                IsUpvotedByMe = discussion.Upvotes.Any(u => u.UserId == userId),
                IsFollowingMe = discussion.Followers.Any(f => f.UserId == userId),
                Replies = discussion.Replies.OrderBy(r => r.CreatedAt).Select(r => new DiscussionDto
                {
                    Id = r.Id,
                    CourseId = r.CourseId,
                    LectureId = r.LectureId,
                    LectureName = r.Lecture?.Title,
                    UserId = r.UserId,
                    UserFullName = r.User.FullName,
                    UserAvatarUrl = r.User.AvatarUrl,
                    Title = r.Title,
                    Content = r.Content,
                    IsInstructorResponse = r.IsInstructorResponse,
                    UpvoteCount = r.UpvoteCount,
                    ReplyCount = 0, // Replies don't have nested replies in this flat view
                    CreatedAt = r.CreatedAt ?? DateTime.UtcNow,
                    IsUpvotedByMe = r.Upvotes.Any(u => u.UserId == userId),
                    IsFollowingMe = false // Follow only applies to main discussion
                }).ToList()
            };

            return Result<DiscussionDetailDto>.Success(detailDto);
        }
        catch (Exception ex)
        {
            return Result<DiscussionDetailDto>.Failure($"An error occurred while fetching discussion details: {ex.Message}");
        }
    }
}

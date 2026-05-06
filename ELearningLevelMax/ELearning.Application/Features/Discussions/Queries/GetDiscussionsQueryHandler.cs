using ELearning.Application.Common;
using ELearning.Application.Features.Discussions.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using System.Linq.Expressions;

namespace ELearning.Application.Features.Discussions.Queries.GetDiscussions;

public class GetDiscussionsQuery : IRequest<Result<List<DiscussionDto>>>
{
    public long CourseId { get; set; }
    public long? LectureId { get; set; }
    public string? SearchTerm { get; set; }
    public bool FilterByAskedByMe { get; set; }
    public bool FilterByFollowing { get; set; }
    public bool FilterByNoResponse { get; set; }
    public string SortBy { get; set; } = "newest";
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}

public class GetDiscussionsQueryHandler : IRequestHandler<GetDiscussionsQuery, Result<List<DiscussionDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetDiscussionsQueryHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<List<DiscussionDto>>> Handle(GetDiscussionsQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var userId = _identityService.GetUserId();

            Expression<Func<LectureDiscussion, bool>> predicate = d =>
                d.CourseId == request.CourseId &&
                d.ParentId == null &&
                (!request.LectureId.HasValue || d.LectureId == request.LectureId) &&
                (string.IsNullOrEmpty(request.SearchTerm) || (d.Title != null && d.Title.Contains(request.SearchTerm)) || d.Content.Contains(request.SearchTerm)) &&
                (!request.FilterByAskedByMe || d.UserId == userId) &&
                (!request.FilterByFollowing || d.Followers.Any(f => f.UserId == userId)) &&
                (!request.FilterByNoResponse || d.Replies.Count == 0);

            Func<IQueryable<LectureDiscussion>, IOrderedQueryable<LectureDiscussion>> orderBy = q => q.OrderByDescending(d => d.CreatedAt);

            if (request.SortBy == "oldest")
                orderBy = q => q.OrderBy(d => d.CreatedAt);
            else if (request.SortBy == "popular")
                orderBy = q => q.OrderByDescending(d => d.UpvoteCount);

            var discussions = await _unitOfWork.Repository<LectureDiscussion>().GetPageAsync(
                request.Page,
                request.PageSize,
                predicate,
                orderBy,
                cancellationToken,
                d => d.User, d => d.Lecture!, d => d.Replies, d => d.Upvotes, d => d.Followers
            );

            var dtos = discussions.Select(d => new DiscussionDto
            {
                Id = d.Id,
                CourseId = d.CourseId,
                LectureId = d.LectureId,
                LectureName = d.Lecture?.Title,
                UserId = d.UserId,
                UserFullName = d.User.FullName,
                UserAvatarUrl = d.User.AvatarUrl,
                Title = d.Title,
                Content = d.Content,
                IsInstructorResponse = d.IsInstructorResponse,
                UpvoteCount = d.UpvoteCount,
                ReplyCount = d.Replies.Count,
                CreatedAt = d.CreatedAt ?? DateTime.UtcNow,
                IsUpvotedByMe = d.Upvotes.Any(u => u.UserId == userId),
                IsFollowingMe = d.Followers.Any(f => f.UserId == userId)
            }).ToList();

            return Result<List<DiscussionDto>>.Success(dtos);
        }
        catch (Exception ex)
        {
            return Result<List<DiscussionDto>>.Failure($"An error occurred while fetching discussions: {ex.Message}");
        }
    }
}

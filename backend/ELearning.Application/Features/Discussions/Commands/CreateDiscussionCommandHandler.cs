using ELearning.Application.Common;
using ELearning.Application.Features.Discussions.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Discussions.Commands.CreateDiscussion;

public class CreateDiscussionCommand : IRequest<Result<DiscussionDto>>
{
    public long CourseId { get; set; }
    public long? LectureId { get; set; }
    public long? ParentId { get; set; }
    public string? Title { get; set; }
    public string Content { get; set; } = string.Empty;
}

public class CreateDiscussionCommandHandler : IRequestHandler<CreateDiscussionCommand, Result<DiscussionDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public CreateDiscussionCommandHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<DiscussionDto>> Handle(CreateDiscussionCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var userId = _identityService.GetUserId();
            var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == request.CourseId);
            
            if (course == null)
                return Result<DiscussionDto>.Failure("Course not found");

            // Check if user is enrolled or is the instructor
            var isInstructor = course.InstructorId == userId;
            var isEnrolled = await _unitOfWork.Repository<Enrollment>().AnyAsync(e => e.UserId == userId && e.CourseId == request.CourseId, cancellationToken);

            if (!isInstructor && !isEnrolled)
                return Result<DiscussionDto>.Failure("You must be enrolled in this course to participate in the Q&A.");

            var discussion = new LectureDiscussion
            {
                CourseId = request.CourseId,
                LectureId = request.LectureId,
                UserId = userId,
                ParentId = request.ParentId,
                Title = request.Title,
                Content = request.Content,
                IsInstructorResponse = isInstructor
            };

            _unitOfWork.Repository<LectureDiscussion>().Add(discussion);
            var success = await _unitOfWork.SaveChangesAsync(cancellationToken) > 0;

            if (!success)
                return Result<DiscussionDto>.Failure("Failed to create discussion");

            // Reload to get user info for DTO
            var created = await _unitOfWork.Repository<LectureDiscussion>().FirstOrDefaultAsync(
                d => d.Id == discussion.Id, 
                null, 
                d => d.User, d => d.Lecture!
            );

            if (created == null) return Result<DiscussionDto>.Failure("Failed to load created discussion");

            var dto = new DiscussionDto
            {
                Id = created.Id,
                CourseId = created.CourseId,
                LectureId = created.LectureId,
                LectureName = created.Lecture?.Title,
                UserId = created.UserId,
                UserFullName = created.User.FullName,
                UserAvatarUrl = created.User.AvatarUrl,
                Title = created.Title,
                Content = created.Content,
                IsInstructorResponse = created.IsInstructorResponse,
                UpvoteCount = 0,
                ReplyCount = 0,
                CreatedAt = created.CreatedAt ?? DateTime.UtcNow,
                IsUpvotedByMe = false,
                IsFollowingMe = false
            };

            return Result<DiscussionDto>.Success(dto);
        }
        catch (Exception ex)
        {
            return Result<DiscussionDto>.Failure($"An error occurred while creating discussion: {ex.Message}");
        }
    }
}

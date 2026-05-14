namespace ELearning.Application.Features.Discussions.DTOs;

public class DiscussionDto
{
    public long Id { get; set; }
    public long CourseId { get; set; }
    public long? LectureId { get; set; }
    public string? LectureName { get; set; }
    public long UserId { get; set; }
    public string UserFullName { get; set; } = string.Empty;
    public string UserAvatarUrl { get; set; } = string.Empty;
    public string? Title { get; set; }
    public string Content { get; set; } = string.Empty;
    public bool IsInstructorResponse { get; set; }
    public int UpvoteCount { get; set; }
    public int ReplyCount { get; set; }
    public DateTime CreatedAt { get; set; }
    
    public bool IsUpvotedByMe { get; set; }
    public bool IsFollowingMe { get; set; }
}

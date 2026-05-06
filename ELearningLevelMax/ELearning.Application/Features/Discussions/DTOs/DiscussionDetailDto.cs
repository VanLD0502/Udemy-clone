namespace ELearning.Application.Features.Discussions.DTOs;

public class DiscussionDetailDto : DiscussionDto
{
    public List<DiscussionDto> Replies { get; set; } = new();
}

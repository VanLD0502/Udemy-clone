namespace ELearning.Application.Features.Quiz.DTOs;

public class ExamCommentDto
    {
        public string Content { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public string DisplayName { get; set; } = null!;
        public string? AvatarUrl { get; set; }
        public int Stars { get; set; }
    
}



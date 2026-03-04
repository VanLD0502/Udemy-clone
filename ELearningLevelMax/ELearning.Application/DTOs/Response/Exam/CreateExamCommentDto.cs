
namespace ELearning.Application.DTOs
{

    public class CreateExamCommentDto
    {
        public string? UserId { get; set; }
        public Guid ExamId { get; set; }
        public string Content { get; set; } = string.Empty;
        public int Stars { get; set; }
    }
}
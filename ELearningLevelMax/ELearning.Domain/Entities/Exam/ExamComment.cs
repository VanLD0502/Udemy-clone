
namespace ELearning.Domain.Entities;

public class ExamComment
{
    public Guid Id { get; set; }
    public Guid ExamId { get; set; }
    public string UserId { get; set; } = null!;
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int Stars { get; set; }

    public Exam? Exam { get; set; }
    public AppUser? User { get; set; }


}
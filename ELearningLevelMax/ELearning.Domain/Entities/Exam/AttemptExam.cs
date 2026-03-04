
namespace ELearning.Domain.Entities
{
    public class AttemptExam
    {
        public Guid Id { get; set; }
        public Guid ExamId { get; set; }
        public string UserId { get; set; } = string.Empty;
        public DateTime StartedAt { get; set; } = DateTime.UtcNow;
        public DateTime? CompletedAt { get; set; }
        public int Score { get; set; } = 0;
        public string AnswersJson { get; set; } = "{}";

        public Exam? Exam { get; set; }
        public AppUser? User { get; set; }
    }
}
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class QuizAttempt
{
    public long Id { get; set; }
    public long UserId { get; set; }
    public long QuizId { get; set; }
    public double Score { get; set; }
    public bool Passed { get; set; }
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    
    // Lưu mảng các mảng index bài làm của học viên: [[0], [1, 2], [0]]
    public string AnswersJson { get; set; } = "[]";
    
    public QuizAttemptStatus Status { get; set; } = QuizAttemptStatus.InProgress;
    
    // Navigation property
    public AppUser User { get; set; } = null!;
}


namespace ELearning.Application.Features.Quiz.DTOs;

public class ExamLeaderboardDto
    {
        public string DisplayName { get; set; } = string.Empty;
        public string? AvatarUrl { get; set; }
        public int Score { get; set; }
        public double TimeSpentSeconds { get; set; }
    
}



using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;

public class QuizQuestion
{
    public long Id { get; set; }
    public long QuizId { get; set; }
    public string Content { get; set; } = null!;
    public QuestionType Type { get; set; }
    
    // Lưu mảng các lựa chọn dưới dạng JSON: ["A", "B", "C"]
    public string OptionsJson { get; set; } = "[]";
    
    // Lưu mảng các index đáp án đúng: [0, 2]
    public string CorrectIndicesJson { get; set; } = "[]";
    
    public string Explanation { get; set; } = string.Empty;
}




using ELearning.Domain.Entities;

public class Quiz : CurriculumItem
{
    public int DurationInMinutes { get; set; }
    public double PassPercent { get; set; }
    public int NumberOfQuestions { get; set; }
    public bool IsPreview { get; set; } = false;
    // public List<QuizQuestion> Questions { get; set; } = new List<QuizQuestion>();
}


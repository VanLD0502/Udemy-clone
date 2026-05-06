using ELearning.Domain.Entities;

namespace ELearning.Domain.Entities;

public class Quiz : CurriculumItem
{
    public bool IsActive { get; set; } = true;
    public bool IsPreview { get; set; } = false;

    // Navigation properties
    public List<QuizQuestion> Questions { get; set; } = new();
}




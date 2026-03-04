
namespace ELearning.Domain.Entities;

public class Option
{
    public string Label { get; set; } = null!; // A, B, C
    public string Content { get; set; } = null!;
    public bool IsCorrect { get; set; }
}
namespace ELearning.Domain.Entities;

public class Question
{
    public int Id { get; set; }
    public string Content { get; set; } = null!;
    public List<Option> Options { get; set; } = new();
}

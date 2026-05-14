
namespace ELearning.Application.Features.Curriculum.DTOs;

public class CurriculumItemResponse
{
    public long Id { get; set; }
    public string Title { get; set; } = null!;
    public string Description { get; set; } = string.Empty;
    public string Class { get; set; } = string.Empty;
    public int ObjectIndex { get; set; }

    public object? Content { get; set; }
}



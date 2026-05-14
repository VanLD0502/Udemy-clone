

namespace ELearning.Domain.Entities;

public class CurriculumIndex
{
    public long Id { get; set; }
    public long CourseId { get; set; }
    public long TargetId { get; set; }
    public string Class { get; set; } = string.Empty;
    public int Order { get; set; }
    public bool IsPendingUpdate { get; set; } = false;
}

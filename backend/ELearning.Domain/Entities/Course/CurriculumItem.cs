

using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class CurriculumItem
{
    public long Id { get; set; }
    public long CourseId { get; set; }
    public string Title { get; set; } = null!;
    public string Description { get; set; } = string.Empty;
    public bool IsPendingUpdate { get; set; } = false;
    public bool IsDeleted { get; set; } = false;
}


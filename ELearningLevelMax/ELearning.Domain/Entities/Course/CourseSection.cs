using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class CourseSection : BaseEntity
{
    public Guid CourseId { get; set; }
    public string Title { get; set; } = null!;
    public virtual Course Course { get; set; } = null!;
}
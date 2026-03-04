using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class CourseSection : BaseEntity
{
    public Guid CourseId { get; set; }
    public string Title { get; set; } = null!;
    public int OrderIndex { get; set; }

    //Khóa ngoại
    public virtual Course Course { get; set; } = null!;

    public virtual ICollection<Lesson> Lessons { get; set; } = new List<Lesson>();
}
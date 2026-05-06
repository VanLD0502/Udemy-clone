using System.ComponentModel.DataAnnotations.Schema;

namespace ELearning.Domain.Entities;

public class CourseTopic
{
    public long CourseId { get; set; }
    public virtual Course Course { get; set; } = null!;

    public long TopicId { get; set; }
    public virtual Topic Topic { get; set; } = null!;

    public bool IsPrimary { get; set; }
}


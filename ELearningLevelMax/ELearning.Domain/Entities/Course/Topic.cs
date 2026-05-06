using ELearning.Domain.Common;
using System.ComponentModel.DataAnnotations.Schema;

namespace ELearning.Domain.Entities;

public class Topic : BaseEntity
{
    public string Name { get; set; } = null!;
    public string Slug { get; set; } = null!;
    public string? Description { get; set; }

    public virtual ICollection<CourseTopic> CourseTopics { get; set; } = new List<CourseTopic>();
    public virtual ICollection<CategoryTopic> CategoryTopics { get; set; } = new List<CategoryTopic>();
}


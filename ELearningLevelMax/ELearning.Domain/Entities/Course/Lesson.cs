using System.Text.Json.Serialization;
using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class Lesson : BaseEntity
{
    public Guid CourseId { get; set; }
    public string Title { get; set; } = null!;
    public bool IsPreview { get; set; }

    public Course Course { get; set; } = null!;
}

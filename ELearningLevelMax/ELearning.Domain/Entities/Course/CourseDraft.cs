using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Common;
using ELearning.Domain.Enums;

namespace ELearning.Domain.Entities;


[Table("course_draft")]
public class CourseDraft : BaseEntity
{
    public string InstructorId { get; set; } = null!;
    public Guid? CourseId { get; set; }
    public string ContentJson { get; set; } = "{}";
    public CourseDraftStatus Status { get; set; } = CourseDraftStatus.Draft;
}

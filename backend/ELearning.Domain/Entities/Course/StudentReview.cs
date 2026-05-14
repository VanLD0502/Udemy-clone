using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class StudentReview : BaseEntity
{
    public long CourseId { get; set; }
    public long StudentId { get; set; }
    
    // Rating from 1 to 5
    public int Rating { get; set; }
    
    // Comment content
    public string Comment { get; set; } = string.Empty;
    
    [ForeignKey("CourseId")]
    public virtual Course Course { get; set; } = null!;
    
    [ForeignKey("StudentId")]
    public virtual AppUser Student { get; set; } = null!;
}


using ELearning.Domain.Common;
using System.ComponentModel.DataAnnotations.Schema;

namespace ELearning.Domain.Entities;

public class CourseRatingSummary : BaseEntity
{
    public long CourseId { get; set; }
    
    public int Rating1Count { get; set; } = 0;
    public int Rating2Count { get; set; } = 0;
    public int Rating3Count { get; set; } = 0;
    public int Rating4Count { get; set; } = 0;
    public int Rating5Count { get; set; } = 0;

    // Navigation property
    [ForeignKey("CourseId")]
    public virtual Course Course { get; set; } = null!;
}

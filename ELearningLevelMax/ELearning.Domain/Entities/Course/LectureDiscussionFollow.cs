using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class LectureDiscussionFollow : BaseEntity
{
    public long LectureDiscussionId { get; set; }
    public long UserId { get; set; }

    [ForeignKey("LectureDiscussionId")]
    public virtual LectureDiscussion Discussion { get; set; } = null!;

    [ForeignKey("UserId")]
    public virtual AppUser User { get; set; } = null!;
}

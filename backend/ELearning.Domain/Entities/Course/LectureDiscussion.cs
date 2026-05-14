using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class LectureDiscussion : BaseEntity
{
    public long CourseId { get; set; }
    public long? LectureId { get; set; }
    public long UserId { get; set; }

    public long? ParentId { get; set; }
    public string? Title { get; set; }
    public string Content { get; set; } = string.Empty;

    // Cờ đánh dấu để Frontend hiển thị nổi bật "Instructor"
    public bool IsInstructorResponse { get; set; }
    public int UpvoteCount { get; set; }

    [ForeignKey("CourseId")]
    public virtual Course Course { get; set; } = null!;

    [ForeignKey("LectureId")]
    public virtual Lecture? Lecture { get; set; }

    [ForeignKey("UserId")]
    public virtual AppUser User { get; set; } = null!;

    [ForeignKey("ParentId")]
    public virtual LectureDiscussion? Parent { get; set; }

    public virtual ICollection<LectureDiscussion> Replies { get; set; } = new List<LectureDiscussion>();
    public virtual ICollection<LectureDiscussionUpvote> Upvotes { get; set; } = new List<LectureDiscussionUpvote>();
    public virtual ICollection<LectureDiscussionFollow> Followers { get; set; } = new List<LectureDiscussionFollow>();
}

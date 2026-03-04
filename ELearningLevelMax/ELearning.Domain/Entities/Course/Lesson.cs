using System.Text.Json.Serialization;
using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class Lesson : BaseEntity
{
    public int SectionId { get; set; }
    public string Title { get; set; } = null!;
    public Guid MediaId { get; set; } // Dùng cho Video;
    public int OrderIndex { get; set; } // Thứ tự của bài học trong phần
    public bool IsPreview { get; set; }
}

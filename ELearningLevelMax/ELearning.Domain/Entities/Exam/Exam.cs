


using System.ComponentModel.DataAnnotations.Schema;

namespace ELearning.Domain.Entities
{
    public class Exam
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = null!;
        public string? Description { get; set; }
        public int DurationMinutes { get; set; } = 60;
        public int TotalScore { get; set; } = 100;
        public bool IsPublic { get; set; }
        public bool IsPasswordRequired { get; set; }
        public string? HashPassword { get; set; }
        public string CreatedBy { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public string ContentJson { get; set; } = "{}";
        public string RawText { get; set; } = string.Empty;

        public int QuestionCount { get; set; } = 0;

        public string ThumbnailUrl { get; set; } = string.Empty;
        public string ThumbnailPublicId { get; set; } = string.Empty;


        [ForeignKey("CreatedBy")]
        public AppUser? Creator { get; set; }
    }

}
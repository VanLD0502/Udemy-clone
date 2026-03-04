using System.ComponentModel.DataAnnotations;
using ELearning.Domain.Enums;

namespace ELearning.Application.DTOs
{

    public class LessonDto
    {
        public string Title { get; set; } = null!;
        [Required]
        public LessonContentType lessonContentType { get; set; }
        public string? Content { get; set; }//Video thì Content = url, File thì Content = fileId, Quiz thì Content = json, Exam thì Content = examId
        public bool IsPreview { get; set; }
    }
}
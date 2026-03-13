using System.ComponentModel.DataAnnotations;
using ELearning.Domain.Enums;

namespace ELearning.Application.DTOs
{

    public class LessonDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
    }
}
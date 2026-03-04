namespace ELearning.Application.DTOs
{
    public class SectionDto
    {
        public string Title { get; set; } = null!;
        public List<LessonDto> Lessons { get; set; } = new();
    }
}
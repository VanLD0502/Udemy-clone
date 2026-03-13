
using ELearning.Application.Features.Courses.Commands.SubmitCourseDraft;
using ELearning.Domain.Entities;

namespace ELearning.Application.DTOs.Curriculum;

public class CourseCurriculumDto
{
    public List<CurriculumItemDto> CurriculumItems { get; set; } = new List<CurriculumItemDto>();

    public Dictionary<Guid, LessonDto> LessonDict { get; set; }

    public Dictionary<Guid, SectionDto> SectionDict { get; set; }

    public CourseCurriculumDto()
    {
        LessonDict = new Dictionary<Guid, LessonDto>();
        SectionDict = new Dictionary<Guid, SectionDto>();
    }
}

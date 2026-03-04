
using ELearning.Application.DTOs;
using ELearning.Domain.Entities;
using Mapster;

namespace ELearning.Application.Mapping;

public class MappingRegister : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.Scan(typeof(MappingRegister).Assembly);

        config.NewConfig<SectionDto, CourseSection>()
            .AfterMapping((src, dest) =>
            {
                int lessonIdx = 1;
                foreach (var lesson in dest.Lessons)
                {
                    lesson.OrderIndex = lessonIdx++;
                }
            });

        // CẤU HÌNH CHO DANH SÁCH SECTION (Curriculum)
        config.NewConfig<List<SectionDto>, List<CourseSection>>()
            .AfterMapping((src, dest) =>
            {
                int sectionIdx = 1;
                foreach (var section in dest)
                {
                    section.OrderIndex = sectionIdx++;
                    section.CreatedAt = DateTime.UtcNow;
                }
            });
    }
}
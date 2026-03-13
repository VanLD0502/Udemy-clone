
using ELearning.Application.DTOs;
using ELearning.Application.Features.Courses.Queries.GetCourses;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using Mapster;

namespace ELearning.Application.Mapping;

public class MappingRegister : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<Course, CourseBasicView>().
            Map(dest => dest.IsPublished, src => src.Status == CourseStatus.Published)
            .Map(dest => dest.Thumbnail, src => string.IsNullOrEmpty(src.ThumbnailKey)
                ? "https://4kwallpapers.com/images/wallpapers/anime-girl-1680x1050-10025.jpg"
                : "http://localhost:9000/images/" + src.ThumbnailKey);
        // config.NewConfig<SectionDto, CourseSection>()
        //     .AfterMapping((src, dest) =>
        //     {
        //         int lessonIdx = 1;
        //         foreach (var lesson in dest.Lessons)
        //         {
        //             lesson.OrderIndex = lessonIdx++;
        //         }
        //     });

        // // CẤU HÌNH CHO DANH SÁCH SECTION (Curriculum)
        // config.NewConfig<List<SectionDto>, List<CourseSection>>()
        //     .AfterMapping((src, dest) =>
        //     {
        //         int sectionIdx = 1;
        //         foreach (var section in dest)
        //         {
        //             section.OrderIndex = sectionIdx++;
        //             section.CreatedAt = DateTime.UtcNow;
        //         }
        //     });


    }
}
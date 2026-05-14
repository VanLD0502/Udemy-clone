using ELearning.Application.Features.Admin.DTOs;
using ELearning.Application.Features.Courses.Queries.GetCourseReviews;
using ELearning.Domain.Entities;
using Mapster;
namespace ELearning.Application.Mapping;

public class MappingRegister : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<Course, AdminCourseApprovalDto>()
             .Map(dest => dest.InstructorName, src => src.Instructor.FullName);

        config.NewConfig<StudentReview, StudentReviewDto>()
            .Map(dest => dest.StudentName, src => src.Student.FullName);
    }
}




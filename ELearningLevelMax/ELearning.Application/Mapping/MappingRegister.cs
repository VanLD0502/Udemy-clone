using ELearning.Application.DTOs;
using ELearning.Application.DTOs.Admin;
using ELearning.Domain.Entities;
using Mapster;
namespace ELearning.Application.Mapping;

public class MappingRegister : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<Course, AdminCourseApprovalDto>()
             .Map(dest => dest.InstructorName, src => src.Instructor.FullName);
    }
}
using ELearning.Application.Dtos;

namespace ELearning.Application.DTOs
{

    public class CourseDto
    {
        public CourseBasicInfoDto? BasicInfo { get; set; }
        public List<SectionDto>? Curriculum { get; set; }

        public CoursePricingDto? Pricing { get; set; }
    }
}
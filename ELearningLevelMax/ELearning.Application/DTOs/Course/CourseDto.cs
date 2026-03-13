using ELearning.Application.Dtos;
using ELearning.Application.DTOs.Curriculum;

namespace ELearning.Application.DTOs
{

    public class CourseDto
    {
        public CourseBasicInfoDto BasicInfo { get; set; }
        public List<CurriculumItemDto> Curriculum { get; set; }

        public CoursePricingDto Pricing { get; set; }

        public CourseDto()
        {
            BasicInfo = new CourseBasicInfoDto();
            Curriculum = new List<CurriculumItemDto>();
            Pricing = new CoursePricingDto();
        }
    }
}
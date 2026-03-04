
using ELearning.Domain.Enums;

namespace ELearning.Application.Dtos
{
    public class CourseBasicInfoDto
    {
        public string Title { get; set; } = string.Empty;
        public int CategoryId { get; set; }
        public CourseLevel Level { get; set; }
        public string Description { get; set; } = string.Empty;
        public string ThumbnailUrl { get; set; } = string.Empty;
        public string ThumbnailPublicId { get; set; } = string.Empty;
    }
}
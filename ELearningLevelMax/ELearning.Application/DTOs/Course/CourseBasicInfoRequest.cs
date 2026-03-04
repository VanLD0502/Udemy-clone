
using ELearning.Domain.Enums;
using Microsoft.AspNetCore.Http;

namespace ELearning.Application.Dtos
{
    public class CourseBasicInfoRequest
    {
        public string Title { get; set; } = string.Empty;
        public int CategoryId { get; set; }
        public CourseLevel Level { get; set; }
        public string Description { get; set; } = string.Empty;

        public IFormFile Thumbnail { get; set; } = null!;
    }
}
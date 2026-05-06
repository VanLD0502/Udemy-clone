
using ELearning.Domain.Enums;
using Microsoft.AspNetCore.Http;





namespace ELearning.Application.Features.Courses.DTOs
{
    public class CourseBasicInfoRequest
    {
        public string Title { get; set; } = string.Empty;
        public string? Subtitle { get; set; } = string.Empty;
        public int? CategoryId { get; set; }
        public int? SubCategoryId { get; set; }
        public CourseLevel Level { get; set; }
        public string? Description { get; set; } = string.Empty;
        public string? ThumbnailKey { get; set; } = string.Empty;
        public long? PromoVideoAssetId { get; set; }
        
        public List<long>? TopicIds { get; set; }
        public long? PrimaryTopicId { get; set; }
    }
}












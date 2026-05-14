
using ELearning.Domain.Enums;





namespace ELearning.Application.Features.Courses.DTOs
{
    public class CourseBasicInfoDto
    {
        //Mé nó.
        public string? Title { get; set; } = string.Empty;
        public string? Subtitle { get; set; } = string.Empty;
        public int? CategoryId { get; set; }
        public int? SubCategoryId { get; set; }
        public CourseLevel? Level { get; set; }
        public string? Description { get; set; } = string.Empty;
        public string? ThumbnailKey { get; set; } = string.Empty;

        //Cái này tương đương 1 phần entity Course, => dữ liệu đến đây là dữ liệu sẽ đưa vào db,
        //phải check cẩn thận. //Tức là ví dụ category mà nạp vào đâu != null, nghĩa là tr đó đã validate hợp lệ.
        public bool CheckIfComplete()
        {
            return !string.IsNullOrWhiteSpace(Title) &&
                    CategoryId.HasValue &&
                    SubCategoryId.HasValue &&
                    Level.HasValue &&
                   !string.IsNullOrWhiteSpace(Description) &&
                   !string.IsNullOrWhiteSpace(ThumbnailKey);
        }

    }
}












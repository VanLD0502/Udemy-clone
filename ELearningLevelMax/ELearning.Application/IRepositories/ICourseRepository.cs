using ELearning.Domain.Entities;
using ELearning.Domain.Enums;

namespace ELearning.Application.IRepositories;

public interface ICourseRepository : IGenericRepository<Course>
{
    Task<List<Course>> GetPublishedCoursesAsync(
        string? search = null, 
        int? categoryId = null, 
        int? subCategoryId = null,
        string? durationRange = null,
        List<long>? topicIds = null,
        CourseLevel? level = null, 
        double? minRating = null,
        PublishCourseSortBy sortBy = PublishCourseSortBy.Newest, 
        int offset = 0, 
        int limit = 10, 
        CancellationToken ct = default);
}


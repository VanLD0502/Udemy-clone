using ELearning.Domain.Entities;
using ELearning.Domain.Enums;

namespace ELearning.Application.IRepositories;

public interface ICourseRepository : IGenericRepository<Course>
{
    Task<List<Course>> GetPublishedCoursesAsync(
        string? search, 
        int? categoryId, 
        int? subCategoryId,
        string? durationRange,
        List<long>? topicIds,
        CourseLevel? level, 
        double? minRating,
        PublishCourseSortBy sortBy, 
        int offset, 
        int limit, 
        CancellationToken ct);
}

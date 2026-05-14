using ELearning.Domain.Entities;
using ELearning.Domain.Enums;

namespace ELearning.Application.IRepositories;

public interface ICourseRepository : IGenericRepository<Course>
{
    /// <summary>
    /// Specialized query for landing page sections and "Load More" using keyset pagination.
    /// Optimized for high performance discovery.
    /// </summary>
    Task<List<Course>> GetCoursesForDiscoveryAsync(
        int? categoryId = null,
        PublishCourseSortBy sortBy = PublishCourseSortBy.Newest,
        long? lastCourseId = null,
        int limit = 10,
        CancellationToken ct = default);

    /// <summary>
    /// Complex search query for the search page with multiple filters and offset pagination.
    /// </summary>
    Task<List<Course>> SearchPublishedCoursesAsync(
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

    /// <summary>
    /// Gets published courses by instructor ID with a limit.
    /// </summary>
    Task<List<Course>> GetCoursesByInstructorIdAsync(long instructorId, int limit = 8, CancellationToken ct = default);

    /// <summary>
    /// Aggregates instructor statistics (students, reviews, ratings, courses) at the database level.
    /// </summary>
    Task<(int TotalStudents, int TotalReviews, double AverageRating, int TotalCourses)> GetInstructorStatsAsync(long instructorId, CancellationToken ct = default);
}

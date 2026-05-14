using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Infrastructure.Repositories;

public class CourseRepository : GenericRepository<Course>, ICourseRepository
{
    public CourseRepository(AppDbContext context) : base(context)
    {
    }

    private IQueryable<Course> GetBasePublishedQuery()
    {
        return _context.Courses
            .AsNoTracking()
            .Where(c => c.Status == CourseStatus.Published);
    }

    public async Task<List<Course>> GetCoursesForDiscoveryAsync(
        int? categoryId = null,
        PublishCourseSortBy sortBy = PublishCourseSortBy.Newest,
        long? lastCourseId = null,
        int limit = 10,
        CancellationToken ct = default)
    {
        var query = GetBasePublishedQuery();

        if (categoryId.HasValue)
        {
            query = query.Where(c => c.CategoryId == categoryId.Value);
        }

        // Keyset Pagination (Seek)
        if (lastCourseId.HasValue)
        {
            var lastCourse = await _context.Courses
                .AsNoTracking()
                .Include(c => c.PriceTier)
                .FirstOrDefaultAsync(c => c.Id == lastCourseId.Value, ct);

            if (lastCourse != null)
            {
                query = sortBy switch
                {
                    PublishCourseSortBy.HighestRated => query.Where(c => c.Rating < lastCourse.Rating || (c.Rating == lastCourse.Rating && c.Id < lastCourse.Id)),
                    PublishCourseSortBy.MostReviewed => query.Where(c => c.NumReviews < lastCourse.NumReviews || (c.NumReviews == lastCourse.NumReviews && c.Id < lastCourse.Id)),
                    PublishCourseSortBy.PriceLowToHigh => query.Where(c => c.PriceTier!.Price > lastCourse.PriceTier!.Price || (c.PriceTier!.Price == lastCourse.PriceTier!.Price && c.Id < lastCourse.Id)),
                    PublishCourseSortBy.PriceHighToLow => query.Where(c => c.PriceTier!.Price < lastCourse.PriceTier!.Price || (c.PriceTier!.Price == lastCourse.PriceTier!.Price && c.Id < lastCourse.Id)),
                    _ => query.Where(c => c.CreatedAt < lastCourse.CreatedAt || (c.CreatedAt == lastCourse.CreatedAt && c.Id < lastCourse.Id))
                };
            }
        }

        // Sorting with tie-breaker
        query = ApplySorting(query, sortBy);

        return await query
            .Include(c => c.Instructor)
            .Include(c => c.PriceTier)
            .Take(limit)
            .ToListAsync(ct);
    }

    public async Task<List<Course>> SearchPublishedCoursesAsync(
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
        CancellationToken ct = default)
    {
        var query = GetBasePublishedQuery();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(c => (c.Title != null && c.Title.ToLower().Contains(searchLower))
                                  || (c.Subtitle != null && c.Subtitle.ToLower().Contains(searchLower)));
        }

        if (categoryId.HasValue)
        {
            query = query.Where(c => c.CategoryId == categoryId.Value);
        }

        if (subCategoryId.HasValue)
        {
            query = query.Where(c => c.SubCategoryId == subCategoryId.Value);
        }

        if (!string.IsNullOrWhiteSpace(durationRange))
        {
            query = durationRange switch
            {
                "0-2" => query.Where(c => c.VideoLength >= 0 && c.VideoLength <= 120),
                "3-6" => query.Where(c => c.VideoLength >= 180 && c.VideoLength <= 360),
                "10-plus" => query.Where(c => c.VideoLength >= 600),
                _ => query
            };
        }

        if (topicIds != null && topicIds.Count > 0)
        {
            query = query.Where(c => c.CourseTopics.Any(ct => topicIds.Contains(ct.TopicId)));
        }

        if (level.HasValue)
        {
            query = query.Where(c => c.Level == level.Value);
        }

        if (minRating.HasValue)
        {
            query = query.Where(c => c.Rating >= minRating.Value);
        }

        query = ApplySorting(query, sortBy);

        return await query
            .Include(c => c.Instructor)
            .Include(c => c.PriceTier)
            .Skip(offset)
            .Take(limit)
            .ToListAsync(ct);
    }

    public async Task<List<Course>> GetCoursesByInstructorIdAsync(long instructorId, int limit = 8, CancellationToken ct = default)
    {
        return await _context.Courses
            .AsNoTracking()
            .Where(c => c.InstructorId == instructorId && c.Status == CourseStatus.Published)
            .OrderByDescending(c => c.Rating)
            .ThenByDescending(c => c.NumReviews)
            .Include(c => c.PriceTier)
            .Take(limit)
            .ToListAsync(ct);
    }

    public async Task<(int TotalStudents, int TotalReviews, double AverageRating, int TotalCourses)> GetInstructorStatsAsync(long instructorId, CancellationToken ct = default)
    {
        var publishedCourses = _context.Courses
            .Where(c => c.InstructorId == instructorId && c.Status == CourseStatus.Published);

        int totalCourses = await publishedCourses.CountAsync(ct);
        
        // Sum and Average are projected to SQL
        int totalReviews = await publishedCourses.SumAsync(c => c.NumReviews ?? 0, ct);
        double averageRating = totalCourses > 0 
            ? await publishedCourses.AverageAsync(c => c.Rating ?? 0, ct) 
            : 0;

        // Total students: Distinct count of unique students across all instructor's published courses
        int totalStudents = await _context.Enrollments
            .Where(e => publishedCourses.Any(c => c.Id == e.CourseId))
            .Select(e => e.UserId)
            .Distinct()
            .CountAsync(ct);

        return (totalStudents, totalReviews, averageRating, totalCourses);
    }

    private IQueryable<Course> ApplySorting(IQueryable<Course> query, PublishCourseSortBy sortBy)
    {
        return sortBy switch
        {
            PublishCourseSortBy.HighestRated => query.OrderByDescending(c => c.Rating).ThenByDescending(c => c.Id),
            PublishCourseSortBy.MostReviewed => query.OrderByDescending(c => c.NumReviews).ThenByDescending(c => c.Id),
            PublishCourseSortBy.PriceLowToHigh => query.OrderBy(c => c.PriceTier!.Price).ThenByDescending(c => c.Id),
            PublishCourseSortBy.PriceHighToLow => query.OrderByDescending(c => c.PriceTier!.Price).ThenByDescending(c => c.Id),
            _ => query.OrderByDescending(c => c.CreatedAt).ThenByDescending(c => c.Id)
        };
    }
}

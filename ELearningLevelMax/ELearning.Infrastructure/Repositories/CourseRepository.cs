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

    public async Task<List<Course>> GetPublishedCoursesAsync(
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
        var query = _context.Courses
            .Include(c => c.Instructor)
            .AsQueryable();

        // 1. Filters
        query = query.Where(c => c.Status == CourseStatus.Published);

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

        // 2. Sorting
        query = sortBy switch
        {
            PublishCourseSortBy.HighestRated => query.OrderByDescending(c => c.Rating),
            PublishCourseSortBy.MostReviewed => query.OrderByDescending(c => c.NumReviews),
            PublishCourseSortBy.PriceLowToHigh => query.OrderBy(c => c.PriceTier!.Price),
            PublishCourseSortBy.PriceHighToLow => query.OrderByDescending(c => c.PriceTier!.Price),
            _ => query.OrderByDescending(c => c.CreatedAt)
        };

        // 3. Execution
        return await query
            .Include(c => c.Instructor).Include(c => c.PriceTier) // Standard includes for listing
            .Skip(offset)
            .Take(limit)
            .ToListAsync(ct);
    }
}


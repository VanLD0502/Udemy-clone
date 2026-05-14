using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Infrastructure.Repositories;

public class StudentReviewRepository : GenericRepository<StudentReview>, IStudentReviewRepository
{
    public StudentReviewRepository(AppDbContext context) : base(context)
    {
    }

    public async Task<(List<StudentReview> Reviews, DateTime? NextCursor, int TotalCount, Dictionary<int, int> RatingCounts)> GetPagedReviewsWithStatsAsync(
        long courseId, 
        DateTime? cursor, 
        int pageSize, 
        int? rating, 
        CancellationToken cancellationToken)
    {
        var query = _dbSet.AsNoTracking().Where(r => r.CourseId == courseId);

        // 1. Thống kê Rating từ bảng Summary (Cực nhanh)
        var summary = await _context.CourseRatingSummaries
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.CourseId == courseId, cancellationToken);

        var ratingCounts = new Dictionary<int, int>
        {
            { 1, summary?.Rating1Count ?? 0 },
            { 2, summary?.Rating2Count ?? 0 },
            { 3, summary?.Rating3Count ?? 0 },
            { 4, summary?.Rating4Count ?? 0 },
            { 5, summary?.Rating5Count ?? 0 }
        };

        // 2. Filter theo Rating nếu có
        if (rating.HasValue)
        {
            query = query.Where(r => r.Rating == rating.Value);
        }

        // 3. Cursor Pagination
        if (cursor.HasValue)
        {
            query = query.Where(r => r.CreatedAt < cursor.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);

        // 4. Lấy dữ liệu kèm Student info
        var reviews = await query
            .OrderByDescending(r => r.CreatedAt)
            .Take(pageSize + 1)
            .Include(r => r.Student)
            .ToListAsync(cancellationToken);

        DateTime? nextCursor = null;
        if (reviews.Count > pageSize)
        {
            nextCursor = reviews[pageSize - 1].CreatedAt;
            reviews = reviews.Take(pageSize).ToList();
        }

        return (reviews, nextCursor, totalCount, ratingCounts);
    }
}

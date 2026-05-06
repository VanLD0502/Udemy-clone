using ELearning.Domain.Entities;

namespace ELearning.Application.IRepositories;

public interface IStudentReviewRepository : IGenericRepository<StudentReview>
{
    Task<(List<StudentReview> Reviews, DateTime? NextCursor, int TotalCount, Dictionary<int, int> RatingCounts)> GetPagedReviewsWithStatsAsync(
        long courseId, 
        DateTime? cursor, 
        int pageSize, 
        int? rating,
        CancellationToken cancellationToken);
}

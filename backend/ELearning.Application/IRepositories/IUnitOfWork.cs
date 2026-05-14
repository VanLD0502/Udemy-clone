using System.Data;

namespace ELearning.Application.IRepositories
{
    public interface IUnitOfWork : IAsyncDisposable
    {
        IDbConnection GetConnection();
        IGenericRepository<T> Repository<T>() where T : class;
        ICourseRepository CourseRepository { get; }
        ICurriculumRepository CurriculumRepository { get; }
        IStudentReviewRepository StudentReviewRepository { get; }
        IOrderRepository OrderRepository { get; }
        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);

        // Transaction helpers
        Task BeginTransactionAsync(CancellationToken cancellationToken = default);
        Task CommitAsync(CancellationToken cancellationToken = default);
        Task RollbackAsync(CancellationToken cancellationToken = default);

        // Convenience: execute an action inside a transaction (commit if ok, rollback on exception)
        Task ExecuteInTransactionAsync(Func<Task> operation, CancellationToken cancellationToken = default);
    }
}

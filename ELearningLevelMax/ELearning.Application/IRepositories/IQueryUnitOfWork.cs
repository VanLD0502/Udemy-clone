using System.Data;

namespace ELearning.Application.IRepositories;

/// <summary>
/// Interface dành riêng cho các tác vụ Query (Đọc). 
/// Giúp tách biệt với IUnitOfWork (Ghi) để sau này dễ dàng chuyển sang Dapper/CQRS.
/// </summary>
public interface IQueryUnitOfWork : IAsyncDisposable
{
    IDbConnection GetConnection();
    IGenericRepository<T> Repository<T>() where T : class;
    ICourseRepository CourseRepository { get; }
    ICurriculumRepository CurriculumRepository { get; }
}

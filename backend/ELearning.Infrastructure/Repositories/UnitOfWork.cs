using System.Collections.Concurrent;
using System.Data;
using ELearning.Application.IRepositories;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace ELearning.Infrastructure.Repositories;


public class UnitOfWork : IUnitOfWork, IQueryUnitOfWork
{
    private readonly AppDbContext _context;
    private IDbContextTransaction? _transaction;
    private readonly ConcurrentDictionary<Type, object> _repositories = new();
    private ICurriculumRepository? _curriculumRepository;
    private ICourseRepository? _courseRepository;
    private IStudentReviewRepository? _studentReviewRepository;
    private IOrderRepository? _orderRepository;

    public ICourseRepository CourseRepository => _courseRepository ??= new CourseRepository(_context);
    public ICurriculumRepository CurriculumRepository => _curriculumRepository ??= new CurriculumRepository(_context);
    public IStudentReviewRepository StudentReviewRepository => _studentReviewRepository ??= new StudentReviewRepository(_context);
    public IOrderRepository OrderRepository => _orderRepository ??= new OrderRepository(_context);

    public UnitOfWork(AppDbContext context)
    {
        _context = context;
    }

    public IGenericRepository<T> Repository<T>() where T : class
    {
        var type = typeof(T);
        if (_repositories.TryGetValue(type, out var repo)) return (IGenericRepository<T>)repo;

        var newRepo = new GenericRepository<T>(_context);
        _repositories[type] = newRepo!;
        return newRepo;
    }

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default) =>
        _context.SaveChangesAsync(cancellationToken);

    public async Task BeginTransactionAsync(CancellationToken cancellationToken = default)
    {
        if (_transaction != null) return; // already in a transaction
        _transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
    }

    public async Task CommitAsync(CancellationToken cancellationToken = default)
    {
        if (_transaction == null) return;
        await _transaction.CommitAsync(cancellationToken);
        await _transaction.DisposeAsync();
        _transaction = null;
    }

    public async Task RollbackAsync(CancellationToken cancellationToken = default)
    {
        if (_transaction == null) return;
        await _transaction.RollbackAsync(cancellationToken);
        await _transaction.DisposeAsync();
        _transaction = null;
    }

    public async Task ExecuteInTransactionAsync(Func<Task> operation, CancellationToken cancellationToken = default)
    {
        await BeginTransactionAsync(cancellationToken);
        try
        {
            await operation();
            await CommitAsync(cancellationToken);
        }
        catch
        {
            await RollbackAsync(cancellationToken);
            throw;
        }
    }

    public async ValueTask DisposeAsync()
    {
        if (_transaction != null)
        {
            await _transaction.DisposeAsync();
            _transaction = null;
        }
        await _context.DisposeAsync();
    }

    public IDbConnection GetConnection()
    {
        return _context.Database.GetDbConnection();
    }
}


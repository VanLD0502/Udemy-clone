using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Infrastructure.Repositories
{
    public class OrderRepository : GenericRepository<Order>, IOrderRepository
    {
        public OrderRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<Order?> GetByIdWithUpdateLockAsync(long id, CancellationToken cancellationToken = default)
        {
            // Sử dụng Raw SQL để áp dụng Hint khóa dòng bi quan cho SQL Server
            // UPDLOCK: Khóa dòng để chuẩn bị cập nhật, ngăn các giao dịch khác đọc dòng này bằng UPDLOCK/XLOCK
            // ROWLOCK: Chỉ khóa dòng hiện tại, tránh khóa cả trang hoặc cả bảng
            return await _context.Orders
                .FromSqlRaw("SELECT * FROM Orders WITH (UPDLOCK, ROWLOCK) WHERE Id = {0}", id)
                .FirstOrDefaultAsync(cancellationToken);
        }
    }
}

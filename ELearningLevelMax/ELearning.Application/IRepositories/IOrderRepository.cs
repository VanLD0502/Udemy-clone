using ELearning.Domain.Entities;

namespace ELearning.Application.IRepositories
{
    public interface IOrderRepository : IGenericRepository<Order>
    {
        /// <summary>
        /// Lấy đơn hàng và thực hiện khóa dòng (Pessimistic Lock) để tránh race condition trong Webhook
        /// </summary>
        Task<Order?> GetByIdWithUpdateLockAsync(long id, CancellationToken cancellationToken = default);
    }
}

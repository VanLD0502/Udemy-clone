using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using System.Threading;
using System.Threading.Tasks;

namespace ELearning.Application.Features.Admin.Categories
{
    // COMMAND: DUYỆT DANH MỤC (ACCEPT)
    public record AcceptCategoryCommand(int Id) : IRequest<Result<bool>>;

    public class AcceptCategoryHandler : IRequestHandler<AcceptCategoryCommand, Result<bool>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public AcceptCategoryHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<Result<bool>> Handle(AcceptCategoryCommand request, CancellationToken cancellationToken)
        {
            var category = await _unitOfWork.Repository<Category>().GetByIdAsync(request.Id);
            if (category == null) return Result<bool>.Failure("Không tìm thấy danh mục", StatusCode.NotFound);

            category.IsActive = true;
            category.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Repository<Category>().Update(category);
            await _unitOfWork.SaveChangesAsync();

            return Result<bool>.Success(true, "Đã duyệt danh mục thành công");
        }
    }

    // COMMAND: XÓA DANH MỤC NHÁP (REMOVE)
    public record RemoveCategoryCommand(int Id) : IRequest<Result<bool>>;

    public class RemoveCategoryHandler : IRequestHandler<RemoveCategoryCommand, Result<bool>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public RemoveCategoryHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<Result<bool>> Handle(RemoveCategoryCommand request, CancellationToken cancellationToken)
        {
            var category = await _unitOfWork.Repository<Category>().GetByIdAsync(request.Id);
            if (category == null) return Result<bool>.Failure("Không tìm thấy danh mục", StatusCode.NotFound);

            // Chỉ cho phép xóa nếu chưa Public
            if (category.IsActive)
            {
                return Result<bool>.Failure("Không thể xóa danh mục đã công khai", StatusCode.BadRequest);
            }

            _unitOfWork.Repository<Category>().Delete(category);
            await _unitOfWork.SaveChangesAsync();

            return Result<bool>.Success(true, "Đã xóa danh mục nháp thành công");
        }
    }
}


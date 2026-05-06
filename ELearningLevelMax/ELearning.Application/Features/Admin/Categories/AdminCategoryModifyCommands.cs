using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace ELearning.Application.Features.Admin.Categories
{
    // COMMAND: TẠO MỚI DANH MỤC
    public record CreateCategoryCommand(
        string Name,
        string Slug,
        string Description,
        int? ParentCategoryId,
        string? IconUrl) : IRequest<Result<int>>;

    public class CreateCategoryHandler : IRequestHandler<CreateCategoryCommand, Result<int>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public CreateCategoryHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<Result<int>> Handle(CreateCategoryCommand request, CancellationToken cancellationToken)
        {
            var category = new Category
            {
                Name = request.Name,
                Slug = request.Slug,
                Description = request.Description,
                ParentCategoryId = request.ParentCategoryId,
                IconUrl = request.IconUrl,
                IsActive = false, // Luôn mặc định là False (Pending) khi mới tạo
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _unitOfWork.Repository<Category>().Add(category);
            await _unitOfWork.SaveChangesAsync();

            return Result<int>.Success(category.Id, "Tạo danh mục thành công");
        }
    }

    // COMMAND: CẬP NHẬT DANH MỤC
    public record UpdateCategoryCommand(
        int Id,
        string Name,
        string Slug,
        string Description,
        int? ParentCategoryId,
        string? IconUrl) : IRequest<Result<bool>>;

    public class UpdateCategoryHandler : IRequestHandler<UpdateCategoryCommand, Result<bool>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public UpdateCategoryHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<Result<bool>> Handle(UpdateCategoryCommand request, CancellationToken cancellationToken)
        {
            var category = await _unitOfWork.Repository<Category>().GetByIdAsync(request.Id);
            if (category == null) return Result<bool>.Failure("Không tìm thấy danh mục", StatusCode.NotFound);

            // Logic: Nếu danh mục đã Active, chúng ta không cho phép đổi ParentCategoryId để giữ cấu trúc
            if (category.IsActive && category.ParentCategoryId != request.ParentCategoryId)
            {
                return Result<bool>.Failure("Không thể thay đổi đơn vị cha của danh mục đã công khai", StatusCode.BadRequest);
            }

            category.Name = request.Name;
            category.Slug = request.Slug;
            category.Description = request.Description;
            category.ParentCategoryId = request.ParentCategoryId;
            category.IconUrl = request.ParentCategoryId == null ? request.IconUrl : null; // Chỉ cate chính mới có ảnh
            category.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Repository<Category>().Update(category);
            await _unitOfWork.SaveChangesAsync();

            return Result<bool>.Success(true, "Cập nhật danh mục thành công");
        }
    }
}


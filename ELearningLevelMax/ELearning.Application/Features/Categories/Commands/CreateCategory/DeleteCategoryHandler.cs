

using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Categories.Commands.CreateCategory;

public record DeleteCategoryCommand(Guid CategoryId) : IRequest<Result<string>>;

public class DeleteCategoryHandler : IRequestHandler<DeleteCategoryCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;

    public DeleteCategoryHandler(IUnitOfWork unitOfWork, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(DeleteCategoryCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var category = await _unitOfWork.Repository<Category>().GetByIdAsync(request.CategoryId);
            if (category == null)
            {
                return Result<string>.Failure("Category not found.", StatusCode.NotFound);
            }

            _unitOfWork.Repository<Category>().Delete(category);
            await _unitOfWork.SaveChangesAsync();

            // Invalidate cache for categories
            await _cacheService.RemoveAsync("categories");

            return Result<string>.Success("Category deleted successfully.");
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"Failed to delete category: {ex.Message}");
        }
    }
}


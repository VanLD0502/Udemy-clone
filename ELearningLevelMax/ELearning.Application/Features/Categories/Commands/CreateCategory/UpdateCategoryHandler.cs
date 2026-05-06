

using System.Security.Principal;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Categories.Commands.CreateCategory;

public class UpdateCategoryRequest
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public int? ParentId { get; set; }
}

public record UpdateCategoryCommand(UpdateCategoryRequest Request) : IRequest<Result<string>>;

public class UpdateCategoryHandler : IRequestHandler<UpdateCategoryCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;

    public UpdateCategoryHandler(IUnitOfWork unitOfWork, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(UpdateCategoryCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var category = await _unitOfWork.Repository<Category>().GetByIdAsync(request.Request.Id);
            if (category == null)
            {
                return Result<string>.Failure("Category not found.", StatusCode.NotFound);
            }

            category.Name = request.Request.Name;
            category.Slug = request.Request.Slug;
            category.ParentCategoryId = request.Request.ParentId;

            _unitOfWork.Repository<Category>().Update(category);
            await _unitOfWork.SaveChangesAsync();

            // Invalidate cache for categories
            await _cacheService.RemoveAsync("categories");

            return Result<string>.Success("Category updated successfully.");
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"Failed to update category: {ex.Message}");
        }
    }
}



using System.Security.Principal;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Categories.Commands.AddCategory;


public class AddCategoryRequest
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public Guid? ParentId { get; set; }
}


public record AddCategoryCommand(AddCategoryRequest command) : IRequest<Result<string>>;


public class AddCategoryHandler : IRequestHandler<AddCategoryCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly ICacheService _cacheService;

    public AddCategoryHandler(IUnitOfWork unitOfWork, IIdentityService identityService, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(AddCategoryCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var category = new Category
            {
                Name = request.command.Name,
                Slug = request.command.Slug,
                ParentCategoryId = request.command.ParentId,
                CreatedBy = _identityService.GetUserId() ?? "Unknown"
            };


            _unitOfWork.Repository<Category>().Add(category);
            await _unitOfWork.SaveChangesAsync();

            // Invalidate cache for categories
            await _cacheService.RemoveAsync("categories");

            return Result<string>.Success("Category added successfully.");
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"Failed to add category: {ex.Message}");
        }
    }
}


using ELearning.Application.Common;
using ELearning.Application.DTOs.Category;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;

namespace ELearning.Application.Features.Categories.Queries.GetCategories;


public record GetCategoriesQuery : IRequest<Result<List<SimpleCategoryDto>>>;
public class GetCategoriesHandler : IRequestHandler<GetCategoriesQuery, Result<List<SimpleCategoryDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ICacheService _cacheService;
    public GetCategoriesHandler(IUnitOfWork unitOfWork, IMapper mapper, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _cacheService = cacheService;
    }
    public async Task<Result<List<SimpleCategoryDto>>> Handle(GetCategoriesQuery request, CancellationToken cancellationToken)
    {
        string key = CacheKeys.Categories;

        var fullCategoriesFromCache = await _cacheService.GetAsync<List<CategoryDto>>(key);

        if (fullCategoriesFromCache != null)
        {
            return Result<List<SimpleCategoryDto>>.Success(fullCategoriesFromCache.Select(c => new SimpleCategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                Slug = c.Slug
            }).ToList());
        }
        var categoriesFromDb = _unitOfWork.Repository<Category>()
            .GetAllAsync(predicate: c => c.ParentCategoryId == null, cancellationToken: cancellationToken)
            .Result;
        var categoriesDto = _mapper.Map<List<CategoryDto>>(categoriesFromDb);
        return Result<List<SimpleCategoryDto>>.Success(categoriesDto.Select(c => new SimpleCategoryDto
        {
            Id = c.Id,
            Name = c.Name,
            Slug = c.Slug
        }).ToList());
    }
}
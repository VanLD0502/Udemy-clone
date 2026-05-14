using ELearning.Application.Features.Categories.DTOs;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;


namespace ELearning.Application.Features.Categories.Queries.GetSubCategories;

public record GetSubCategoriesQuery(int CategoryId) : IRequest<Result<List<SimpleCategoryDto>>>;
public class GetSubCategoriesHandler : IRequestHandler<GetSubCategoriesQuery, Result<List<SimpleCategoryDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ICacheService cacheService;

    public GetSubCategoriesHandler(IUnitOfWork unitOfWork, IMapper mapper, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        this.cacheService = cacheService;
    }

    public async Task<Result<List<SimpleCategoryDto>>> Handle(GetSubCategoriesQuery request, CancellationToken cancellationToken)
    {
        var key = CacheKeys.Categories;
        var allCategoriesDto = await cacheService.GetAsync<List<CategoryDto>>(key);

        if (allCategoriesDto == null)
        {
            var categoriesFromDb = await _unitOfWork.Repository<Category>()
                .GetAllAsync(
                    predicate: c => c.ParentCategoryId == null,
                    includes: c => c.SubCategories,
                    cancellationToken: cancellationToken
                );

            if (categoriesFromDb == null) return Result<List<SimpleCategoryDto>>.Failure("Không tìm thấy danh mục nào.");

            allCategoriesDto = _mapper.Map<List<CategoryDto>>(categoriesFromDb);

            // Lưu cache vĩnh viễn (hoặc thời gian dài), admin thêm mới thì xóa key này
            await cacheService.SetAsync(key, allCategoriesDto, TimeSpan.FromDays(365));
        }

        var parentCategory = allCategoriesDto
            .FirstOrDefault(c => c.Id == request.CategoryId);

        if (parentCategory == null || parentCategory.SubCategories == null)
        {
            return Result<List<SimpleCategoryDto>>.Failure("Không tìm thấy danh mục con.");
        }

        return Result<List<SimpleCategoryDto>>.Success(_mapper.Map<List<SimpleCategoryDto>>(parentCategory.SubCategories));
    }
}





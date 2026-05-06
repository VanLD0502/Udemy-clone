using ELearning.Application.Features.Categories.DTOs;



using System.Security.Cryptography.X509Certificates;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;
using Microsoft.Extensions.Logging;

namespace ELearning.Application.Features.Categories.Queries.GetFullCategories;

public class CatergoryFilter
{
    public string? Name { get; set; }
    public int PageSize { get; set; } = 3;
    public int PageNumber { get; set; } = 1;
}
public record GetFullCategoriesQuery(CatergoryFilter? Filter = null) : IRequest<Result<List<CategoryDto>>>;
public class GetFullCategoriesHandler : IRequestHandler<GetFullCategoriesQuery, Result<List<CategoryDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ICacheService _cacheService;

    public GetFullCategoriesHandler(IUnitOfWork unitOfWork, IMapper mapper, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _cacheService = cacheService;
    }

    public async Task<Result<List<CategoryDto>>> Handle(GetFullCategoriesQuery request, CancellationToken cancellationToken)
    {
        var key = "categories";

        try
        {
            var allCategoriesDto = await _cacheService.GetAsync<List<CategoryDto>>(key);

            if (allCategoriesDto == null)
            {

                var categoriesFromDb = await _unitOfWork.Repository<Category>()
                    .GetAllAsync(
                        predicate: c => c.ParentCategoryId == null,
                        includes: c => c.SubCategories,
                        cancellationToken: cancellationToken
                    );

                if (categoriesFromDb == null || !categoriesFromDb.Any())
                {
                    return Result<List<CategoryDto>>.Failure("Categories not found in database.");
                }

                allCategoriesDto = _mapper.Map<List<CategoryDto>>(categoriesFromDb);

                await _cacheService.SetAsync(key, allCategoriesDto, TimeSpan.FromHours(1));
            }

            var filteredQuery = allCategoriesDto.AsQueryable();

            if (request.Filter != null)
            {
                if (!string.IsNullOrEmpty(request.Filter.Name))
                {
                    filteredQuery = filteredQuery.Where(c => c.Name.Contains(request.Filter.Name, StringComparison.OrdinalIgnoreCase));
                }

                var pageNumber = request.Filter.PageNumber > 0 ? request.Filter.PageNumber : 1;
                var pageSize = request.Filter.PageSize > 0 ? request.Filter.PageSize : 10;

                filteredQuery = filteredQuery.Skip((pageNumber - 1) * pageSize).Take(pageSize);
            }

            var result = filteredQuery.ToList();

            return Result<List<CategoryDto>>.Success(result);
        }
        catch (Exception ex)
        {
            return Result<List<CategoryDto>>.Failure($"An error occurred: {ex.Message}");
        }
    }
}





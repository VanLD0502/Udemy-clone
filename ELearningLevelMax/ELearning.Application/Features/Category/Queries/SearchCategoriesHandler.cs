


using System.Security.Cryptography.X509Certificates;
using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.Extensions.Logging;

public class CatergoryFilter
{
    public string? Name { get; set; }
    public int PageSize { get; set; } = 3;
    public int PageNumber { get; set; } = 1;
}
public record GetCategoryQuery(CatergoryFilter Filter) : IRequest<Result<List<Category>>>;
public class GetCategoriesHandler : IRequestHandler<GetCategoryQuery, Result<List<Category>>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetCategoriesHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<List<Category>>> Handle(GetCategoryQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var categories = await _unitOfWork.Repository<Category>().GetPageAsync(
                pageNumber: request.Filter.PageNumber,
                pageSize: request.Filter.PageSize,
                predicate: c => string.IsNullOrEmpty(request.Filter.Name) || c.Name.Contains(request.Filter.Name),
                includes: c => c.SubCategories,
                cancellationToken: cancellationToken
            );

            if (categories == null || categories.Count == 0)
            {
                return Result<List<Category>>.Failure("Categories not found.");
            }

            return Result<List<Category>>.Success(categories);
        }
        catch (Exception ex)
        {
            return Result<List<Category>>.Failure($"An error occurred while retrieving categories: {ex.Message}");
        }
    }
}
using ELearning.Application.Features.Admin.DTOs;
using ELearning.Application.Common;

using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System;

namespace ELearning.Application.Features.Admin.Categories
{
    public record GetAdminCategoriesQuery(
        int Page = 1,
        int PageSize = 8,
        bool? IsActive = null,
        string? SearchTerm = null) : IRequest<Result<PagedResult<AdminCategoryDto>>>;

    public class GetAdminCategoriesHandler : IRequestHandler<GetAdminCategoriesQuery, Result<PagedResult<AdminCategoryDto>>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public GetAdminCategoriesHandler(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<Result<PagedResult<AdminCategoryDto>>> Handle(GetAdminCategoriesQuery request, CancellationToken cancellationToken)
        {
            // Lấy danh mục cha (ParentCategoryId == null)
            var totalCount = await _unitOfWork.Repository<Category>().CountAsync(c =>
                c.ParentCategoryId == null &&
                (request.IsActive == null || c.IsActive == request.IsActive) &&
                (string.IsNullOrEmpty(request.SearchTerm) || c.Name.Contains(request.SearchTerm)));

            var categories = await _unitOfWork.Repository<Category>().GetPageAsync(
                pageNumber: request.Page,
                pageSize: request.PageSize,
                predicate: c =>
                    c.ParentCategoryId == null &&
                    (request.IsActive == null || c.IsActive == request.IsActive) &&
                    (string.IsNullOrEmpty(request.SearchTerm) || c.Name.Contains(request.SearchTerm)),
                orderBy: c => c.OrderBy(x => x.CreatedAt), // Hoặc DisplayOrder nếu có
                includes: c => c.SubCategories);

            // Map kết quả sang DTO
            var categoryDtos = _mapper.Map<List<AdminCategoryDto>>(categories);

            var pagedResult = new PagedResult<AdminCategoryDto>
            {
                Items = categoryDtos,
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize
            };

            return Result<PagedResult<AdminCategoryDto>>.Success(pagedResult);
        }
    }
}





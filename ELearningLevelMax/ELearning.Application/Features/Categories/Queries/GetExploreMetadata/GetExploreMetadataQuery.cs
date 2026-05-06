using ELearning.Application.Features.Categories.DTOs;
using ELearning.Application.Features.Topics.DTOs;
using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;

using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;


namespace ELearning.Application.Features.Categories.Queries.GetExploreMetadata;

public record GetExploreMetadataQuery(string CategorySlug, string? SubCategorySlug = null) : IRequest<Result<ExploreMetadataDto>>;

public class GetExploreMetadataHandler : IRequestHandler<GetExploreMetadataQuery, Result<ExploreMetadataDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetExploreMetadataHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<ExploreMetadataDto>> Handle(GetExploreMetadataQuery request, CancellationToken cancellationToken)
    {
        // 1. Tìm Category cha trước thông qua GenericRepository với includes
        var parentCategory = await _unitOfWork.Repository<Category>()
            .FirstOrDefaultAsync(
                c => c.Slug == request.CategorySlug,
                null,
                c => c.SubCategories,
                c => c.CategoryTopics); // Ta sẽ lấy kèm topics của Category chính (nếu có)

        if (parentCategory == null)
            return Result<ExploreMetadataDto>.Failure("Category not found");

        Category? currentSubCategory = null;

        if (!string.IsNullOrEmpty(request.SubCategorySlug))
        {
            // Tìm subcategory cụ thể theo slug
            currentSubCategory = parentCategory.SubCategories
                .FirstOrDefault(s => s.Slug == request.SubCategorySlug);
        }
        else
        {
            // Nếu không có sub slug, mặc định lấy cái đầu tiên
            currentSubCategory = parentCategory.SubCategories.FirstOrDefault();
        }

        if (currentSubCategory == null)
            return Result<ExploreMetadataDto>.Failure("SubCategory not found");

        // 2. Load Topics cho currentSubCategory cụ thể (vì generic repository không hỗ trợ deep then include dễ dàng)
        var subWithTopics = await _unitOfWork.Repository<Category>()
            .FirstOrDefaultAsync(
                c => c.Id == currentSubCategory.Id,
                null,
                c => c.CategoryTopics);

        // Cần lấy thêm thông tin Topic thực tế (vì include trên chỉ lấy CategoryTopic)
        // Trong kiến trúc hiện tại, ta có thể dùng TopicRepository hoặc query trực tiếp nếu cần.
        // Tuy nhiên, để tuân thủ pattern, ta sẽ lấy danh sách TopicId rồi load hoặc include sâu hơn.

        // Cập nhật lại: Ta sẽ dùng include sâu hơn nếu EF hỗ trợ qua Expression
        var subCategoryFull = await _unitOfWork.Repository<Category>()
            .FirstOrDefaultAsync(
                c => c.Id == currentSubCategory.Id,
                null,
                c => c.CategoryTopics);

        // Lấy danh sách TopicId
        var topicIds = subWithTopics?.CategoryTopics.Select(ct => ct.TopicId).ToList() ?? new List<long>();
        var relatedTopics = new List<Topic>();
        if (topicIds.Any())
        {
            relatedTopics = await _unitOfWork.Repository<Topic>()
                .GetAllAsync(t => topicIds.Contains(t.Id));
        }

        var result = new ExploreMetadataDto
        {
            ParentCategory = new SimpleCategoryDto
            {
                Id = parentCategory.Id,
                Name = parentCategory.Name,
                Slug = parentCategory.Slug
            },
            CurrentSubCategory = new SimpleCategoryDto
            {
                Id = currentSubCategory.Id,
                Name = currentSubCategory.Name,
                Slug = currentSubCategory.Slug
            },
            SiblingSubCategories = parentCategory.SubCategories
                .Select(s => new SimpleCategoryDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Slug = s.Slug
                })
                .ToList(),
            Topics = relatedTopics.Select(t => new SimpleTopicDto
            {
                Id = t.Id,
                Name = t.Name,
                Slug = t.Slug
            }).ToList()
        };

        return Result<ExploreMetadataDto>.Success(result);
    }
}






using ELearning.Application.Features.Topics.DTOs;

namespace ELearning.Application.Features.Categories.DTOs;

public class ExploreMetadataDto
{
    public SimpleCategoryDto CurrentSubCategory { get; set; } = null!;
    public SimpleCategoryDto ParentCategory { get; set; } = null!;
    public List<SimpleCategoryDto> SiblingSubCategories { get; set; } = new();
    public List<SimpleTopicDto> Topics { get; set; } = new();
}











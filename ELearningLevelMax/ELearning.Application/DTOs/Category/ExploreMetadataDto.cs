namespace ELearning.Application.DTOs.Category;

public class ExploreMetadataDto
{
    public SimpleCategoryDto CurrentSubCategory { get; set; } = null!;
    public SimpleCategoryDto ParentCategory { get; set; } = null!;
    public List<SimpleCategoryDto> SiblingSubCategories { get; set; } = new();
    public List<Dtos.Topic.SimpleTopicDto> Topics { get; set; } = new();
}




namespace ELearning.Application.Features.Categories.DTOs;

public class CategoryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;

    public List<SimpleCategoryDto> SubCategories { get; set; } = new List<SimpleCategoryDto>();
}










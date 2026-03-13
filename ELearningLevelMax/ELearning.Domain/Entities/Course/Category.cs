using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int? ParentCategoryId { get; set; }

    public string Slug { get; set; } = string.Empty;

    public string CreatedBy { get; set; } = string.Empty;
    public virtual Category? ParentCategory { get; set; }
    public virtual ICollection<Category> SubCategories { get; set; } = new List<Category>();
}

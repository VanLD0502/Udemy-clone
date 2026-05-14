using ELearning.Domain.Common;
using System.Text.Json.Serialization;
using System;

namespace ELearning.Domain.Entities;

public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int? ParentCategoryId { get; set; }

    public string Slug { get; set; } = string.Empty;
    public long? CreatedBy { get; set; } = 0;

    public bool IsActive { get; set; } = false; // Mặc định là false (Pending)
    public string? IconUrl { get; set; } // Chỉ dành cho Cate chính
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    [JsonIgnore]
    public virtual Category? ParentCategory { get; set; }
    
    [JsonIgnore]
    public virtual ICollection<Category> SubCategories { get; set; } = new List<Category>();

    [JsonIgnore]
    public virtual ICollection<CategoryTopic> CategoryTopics { get; set; } = new List<CategoryTopic>();
}


using System;
using System.Collections.Generic;





namespace ELearning.Application.Features.Admin.DTOs
{
    public class AdminCategoryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int? ParentCategoryId { get; set; }
        public bool IsActive { get; set; }
        public string? IconUrl { get; set; }
        public long? CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public List<AdminCategoryDto> SubCategories { get; set; } = new List<AdminCategoryDto>();
    }
}












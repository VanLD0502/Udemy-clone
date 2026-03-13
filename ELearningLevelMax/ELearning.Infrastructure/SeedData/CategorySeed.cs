using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

public static class DbInitializer
{
    public static async Task SeedCategoriesAsync(AppDbContext context)
    {
        // 1. Kiểm tra xem đã có dữ liệu chưa
        if (await context.Categories.AnyAsync()) return;

        // 2. Tạo các Category cha (Level 1)
        var devCategory = new Category
        {
            Name = "Lập trình",
            Slug = "development",
            Description = "Software Development",
            CreatedBy = "System"
        };

        var designCategory = new Category
        {
            Name = "Thiết kế",
            Slug = "design",
            Description = "UI/UX & Graphics",
            CreatedBy = "System"
        };

        await context.Categories.AddRangeAsync(devCategory, designCategory);

        // Lưu lần 1 để Database sinh ID (int)
        await context.SaveChangesAsync();

        // 3. Tạo các Category con (Level 2) sử dụng ID vừa được sinh ra
        var subCategories = new List<Category>
        {
            // Con của Lập trình
            new Category {
                ParentCategoryId = devCategory.Id, // Lấy ID vừa sinh
                Name = "ASP.NET Core API",
                Slug = "aspnet-core-api",
                CreatedBy = "System"
            },
            new Category {
                ParentCategoryId = devCategory.Id,
                Name = "React & Next.js",
                Slug = "react-nextjs",
                CreatedBy = "System"
            },

            // Con của Thiết kế
            new Category {
                ParentCategoryId = designCategory.Id, // Lấy ID vừa sinh
                Name = "Figma UI Design",
                Slug = "figma-design",
                CreatedBy = "System"
            },
            new Category {
                ParentCategoryId = designCategory.Id,
                Name = "Photoshop Basics",
                Slug = "photoshop-basics",
                CreatedBy = "System"
            }
        };

        await context.Categories.AddRangeAsync(subCategories);

        // Lưu lần 2 để hoàn tất
        await context.SaveChangesAsync();
    }
}
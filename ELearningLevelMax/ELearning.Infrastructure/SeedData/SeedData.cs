using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using ELearning.Models.Entities;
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
            CreatedBy = 1
        };

        var designCategory = new Category
        {
            Name = "Thiết kế",
            Slug = "design",
            Description = "UI/UX & Graphics",
            CreatedBy = 1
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
            },
            new Category {
                ParentCategoryId = devCategory.Id,
                Name = "React & Next.js",
                Slug = "react-nextjs",
            },

            // Con của Thiết kế
            new Category {
                ParentCategoryId = designCategory.Id, // Lấy ID vừa sinh
                Name = "Figma UI Design",
                Slug = "figma-design",
            },
            new Category {
                ParentCategoryId = designCategory.Id,
                Name = "Photoshop Basics",
                Slug = "photoshop-basics",
            }
        };

        await context.Categories.AddRangeAsync(subCategories);

        // Lưu lần 2 để hoàn tất
        await context.SaveChangesAsync();
    }

    public static async Task SeedPricingAsync(AppDbContext context)
    {
        if (!await context.PriceTiers.AnyAsync())
        {
            var tiers = new List<PriceTier>
        {
            new PriceTier { Price = 9.99m },
            new PriceTier { Price = 19.99m },
            new PriceTier { Price = 49.99m },
            new PriceTier { Price = 79.99m },
            new PriceTier { Price = 99.99m }
        };
            await context.PriceTiers.AddRangeAsync(tiers);
        }

        // 2. Seed Currency Configs (Cấu hình đa tiền tệ)
        if (!await context.Currencies.AnyAsync())
        {
            var configs = new List<Currency>
        {
            new Currency
            {
                Code = "USD",
                ExchangeRate = 1m,
                RoundingType = RoundingType.SUFFIX_99,
                Symbol = "$"
            },

            new Currency
            {
                Code = "VND",
                ExchangeRate = 20000m,
                RoundingType = RoundingType.SUFFIX_9000,
                Symbol = "đ"
            },

            new Currency
            {
                Code = "JPY",
                ExchangeRate = 150m,
                RoundingType = RoundingType.SUFFIX_0000,
                Symbol = "¥"
            },

            new Currency
            {
                Code = "EUR",
                ExchangeRate = 0.92m,
                RoundingType = RoundingType.SUFFIX_99,
                Symbol = "€"
            }
        };
            await context.Currencies.AddRangeAsync(configs);
        }

        await context.SaveChangesAsync();
    }

}
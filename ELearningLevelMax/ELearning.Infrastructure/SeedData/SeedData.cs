using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using ELearning.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using ELearning.Application.Common.Security;
using System.Reflection;
using System.Security.Claims;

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
        // 1. Seed Price Tiers
        if (!await context.PriceTiers.AnyAsync())
        {
            var prices = new List<decimal>
            {
                0.00m,   // Tier 0 (Free)
                19.99m,  // Tier 1
                22.99m,  // Tier 2
                24.99m,  // Tier 3
                27.99m,  // Tier 4
                29.99m,  // Tier 5
                34.99m,  // Tier 6
                39.99m,  // Tier 7
                44.99m,  // Tier 8
                49.99m,  // Tier 9
                54.99m,  // Tier 10
                59.99m,  // Tier 11
                64.99m,  // Tier 12
                69.99m,  // Tier 13
                74.99m,  // Tier 14
                79.99m,  // Tier 15
                84.99m,  // Tier 16
                89.99m,  // Tier 17
                94.99m,  // Tier 18
                99.99m,  // Tier 19
                109.99m, // Tier 20
                119.99m, // Tier 21
                124.99m, // Tier 22
                129.99m, // Tier 23
                139.99m, // Tier 24
                149.99m, // Tier 25
                159.99m, // Tier 26
                174.99m, // Tier 27
                189.99m, // Tier 28
                199.99m  // Tier 29
            };

            var tiers = prices.Select(p => new PriceTier { Price = p }).ToList();
            await context.PriceTiers.AddRangeAsync(tiers);
            await context.SaveChangesAsync();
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

    public static async Task SeedSecurityAsync(UserManager<AppUser> userManager, RoleManager<IdentityRole<long>> roleManager)
    {
        // 1. Tạo các Role mặc định
        string[] roles = { "Admin", "User" };
        foreach (var roleName in roles)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new IdentityRole<long>(roleName));
            }
        }

        // 2. Lấy Role Admin để gán Token Permission
        var adminRole = await roleManager.FindByNameAsync("Admin");
        if (adminRole != null)
        {
            var allPermissions = GetAllPermissions();
            var existingClaims = await roleManager.GetClaimsAsync(adminRole);

            foreach (var permission in allPermissions)
            {
                if (!existingClaims.Any(c => c.Type == "Permission" && c.Value == permission))
                {
                    await roleManager.AddClaimAsync(adminRole, new Claim("Permission", permission));
                }
            }
        }

        // 3. Tạo User Admin mặc định
        var adminEmail = "uchiha@gmail.com";
        var adminUser = await userManager.FindByEmailAsync(adminEmail);
        if (adminUser == null)
        {
            adminUser = new AppUser
            {
                UserName = adminEmail,
                Email = adminEmail,
                FullName = "Sasuke Uchiha",
                EmailConfirmed = true,
                CreatedAt = DateTime.UtcNow
            };

            var result = await userManager.CreateAsync(adminUser, "Admin@123");
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(adminUser, "Admin");
            }
        }
    }

    private static List<string> GetAllPermissions()
    {
        var permissions = new List<string>();
        var modules = typeof(Permissions).GetNestedTypes(BindingFlags.Public | BindingFlags.Static);

        foreach (var module in modules)
        {
            var fields = module.GetFields(BindingFlags.Public | BindingFlags.Static | BindingFlags.FlattenHierarchy)
                .Where(f => f.IsLiteral && !f.IsInitOnly);

            foreach (var field in fields)
            {
                var value = field.GetValue(null)?.ToString();
                if (!string.IsNullOrEmpty(value))
                {
                    permissions.Add(value);
                }
            }
        }
        return permissions;
    }

    public static async Task SeedTopicsAsync(AppDbContext context)
    {
        if (await context.Topics.AnyAsync()) return;

        var defaultTopics = new List<Topic>
        {
            new Topic { Name = "React", Slug = "react", Description = "React frontend library" },
            new Topic { Name = "Next.js", Slug = "nextjs", Description = "React framework" },
            new Topic { Name = "ASP.NET Core", Slug = "asp-net-core", Description = ".NET web framework" },
            new Topic { Name = "Python", Slug = "python", Description = "Python programming language" },
            new Topic { Name = "Machine Learning", Slug = "machine-learning", Description = "AI and ML" },
            new Topic { Name = "Docker", Slug = "docker", Description = "Containerization platform" },
            new Topic { Name = "Kubernetes", Slug = "kubernetes", Description = "Container orchestration" },
            new Topic { Name = "JavaScript", Slug = "javascript", Description = "JS programming" },
            new Topic { Name = "TypeScript", Slug = "typescript", Description = "Strongly typed JS" },
            new Topic { Name = "SQL Server", Slug = "sql-server", Description = "Relational DB" },
            new Topic { Name = "PostgreSQL", Slug = "postgresql", Description = "Open source DB" },
            new Topic { Name = "Figma", Slug = "figma", Description = "Design tool" },
            new Topic { Name = "Photoshop", Slug = "photoshop", Description = "Image editing" },
            new Topic { Name = "UI/UX", Slug = "ui-ux", Description = "User experience design" },
            new Topic { Name = "C#", Slug = "csharp", Description = "C# programming language" },
        };

        await context.Topics.AddRangeAsync(defaultTopics);
        await context.SaveChangesAsync();
    }

    public static async Task SeedCategoryTopicsAsync(AppDbContext context)
    {
        if (await context.CategoryTopics.AnyAsync()) return;

        // Định nghĩa các mối liên hệ mẫu (SubCategorySlug -> List of TopicSlugs)
        var mapping = new Dictionary<string, List<string>>
        {
            { "aspnet-core-api", new() { "asp-net-core", "csharp", "sql-server" } },
            { "react-nextjs", new() { "react", "nextjs", "javascript", "typescript" } },
            { "figma-design", new() { "figma", "ui-ux" } },
            { "photoshop-basics", new() { "photoshop" } },
            
            // Udemy Seeder generated slugs (cần khớp với logic GetSmartSubCatName)
            { "lập-trình-web", new() { "react", "nextjs", "javascript", "typescript", "asp-net-core" } },
            { "khoa-học-dữ-liệu", new() { "python", "machine-learning", "postgresql", "sql-server" } },
            { "thiết-kế-ui/ux", new() { "figma", "ui-ux" } },
            { "thiết-kế-đồ-họa", new() { "photoshop" } }
        };

        var categories = await context.Categories.Where(c => c.ParentCategoryId != null).ToListAsync();
        var topics = await context.Topics.ToListAsync();

        var categoryTopics = new List<CategoryTopic>();

        foreach (var entry in mapping)
        {
            var category = categories.FirstOrDefault(c => c.Slug == entry.Key);
            if (category == null) continue;

            foreach (var topicSlug in entry.Value)
            {
                var topic = topics.FirstOrDefault(t => t.Slug == topicSlug);
                if (topic == null) continue;

                categoryTopics.Add(new CategoryTopic { CategoryId = category.Id, TopicId = topic.Id });
            }
        }

        if (categoryTopics.Any())
        {
            await context.CategoryTopics.AddRangeAsync(categoryTopics);
            await context.SaveChangesAsync();
        }
    }
}
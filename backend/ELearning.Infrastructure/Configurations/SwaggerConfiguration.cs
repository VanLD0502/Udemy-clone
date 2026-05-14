using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi.Models;

namespace ELearning.Infrastructure.Configurations;

public static class SwaggerConfiguration
{
    public static void AddSwaggerConfiguration(this IServiceCollection services)
    {
        services.AddSwaggerGen(options =>
        {
            // 1. Thông tin chung về tài liệu API
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Version = "v1",
                Title = "ELearning API",
                Description = "Hệ thống quản lý khóa học - Phân quyền Role & Ownership"
            });

            // 2. Cấu hình bảo mật JWT
            var securityScheme = new OpenApiSecurityScheme
            {
                Name = "Authorization",
                Type = SecuritySchemeType.Http, // Bản mới dùng Http cho Bearer
                Scheme = "bearer",
                BearerFormat = "JWT",
                In = ParameterLocation.Header,
                Description = "Nhập Token theo đúng định dạng: {your_token}"
            };

            options.AddSecurityDefinition("Bearer", securityScheme);

            // 3. Áp dụng bảo mật cho toàn bộ Swagger UI
            options.AddSecurityRequirement(new OpenApiSecurityRequirement
            {
                {
                    new OpenApiSecurityScheme
                    {
                        Reference = new OpenApiReference
                        {
                            Type = ReferenceType.SecurityScheme,
                            Id = "Bearer"
                        }
                    },
                    System.Array.Empty<string>()
                }
            });
        });
    }
}

using Amazon.S3;
using Amazon.S3.Model;
using CloudinaryDotNet;
using ELearning.Application.Common.Settings;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Common.Settings;
using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using ELearning.Infrastructure.Filters;
using ELearning.Infrastructure.Repositories;
using ELearning.Infrastructure.Services;
using ELearning.Services;
using Mapster;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using StackExchange.Redis;

namespace ELearning.Infrastructure.Configurations;

public static class InfrastructureConfiguration
{
    private static async Task ConfigureMinioCors(IAmazonS3 s3Client, string bucketName)
    {
        try
        {
            await s3Client.PutCORSConfigurationAsync(new PutCORSConfigurationRequest
            {
                BucketName = bucketName,
                Configuration = new CORSConfiguration
                {
                    Rules = new List<CORSRule>
                {
                    new CORSRule
                    {
                        AllowedHeaders = new List<string> { "*" },
                        AllowedMethods = new List<string> { "GET", "HEAD" },
                        AllowedOrigins = new List<string> { "*" },
                        ExposeHeaders = new List<string> {
                            "ETag",
                            "Content-Length",
                            "Content-Range",
                            "Access-Control-Allow-Origin" // Thêm cái này
                        },
                        MaxAgeSeconds = 3000
                    }
                }
                }
            });
        }
        catch { /* Log lỗi nếu bucket chưa tồn tại */ }
    }

    private static async Task MakeBucketPublic(IAmazonS3 s3Client, string bucketName)
    {
        // Chính sách cho phép bất kỳ ai cũng có thể đọc file (GetObject)
        string policy = $@"{{
    ""Version"": ""2012-10-17"",
    ""Statement"": [
        {{
            ""Effect"": ""Allow"",
            ""Principal"": ""*"",
            ""Action"": [
                ""s3:GetBucketLocation"",
                ""s3:ListBucket""
            ],
            ""Resource"": [""arn:aws:s3:::{bucketName}""]
        }},
        {{
            ""Effect"": ""Allow"",
            ""Principal"": ""*"",
            ""Action"": [""s3:GetObject""],
            ""Resource"": [""arn:aws:s3:::{bucketName}/*""]
        }}
    ]
}}";

        try
        {
            await s3Client.PutBucketPolicyAsync(bucketName, policy);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Không thể set Public: {ex.Message}");
        }
    }

    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<JwtOptions>(configuration.GetSection("Jwt"));
        services.Configure<CloudinaryOptions>(configuration.GetSection("CloudinarySettings"));

        services.AddSingleton<IAmazonS3>(sp =>
        {
            var config = new AmazonS3Config
            {
                ServiceURL = "http://localhost:9000",
                ForcePathStyle = true, // BẮT BUỘC cho MinIO
                UseHttp = true
            };

            var client = new AmazonS3Client(
                "minioadmin",       // access key
                "minioadmin",       // secret key
                config
            );

            string realBucketName = "elearning-videos";

            Task.Run(async () => await ConfigureMinioCors(client, realBucketName)).Wait();
            Task.Run(async () => await MakeBucketPublic(client, realBucketName)).Wait();

            return client;
        });



        var connectionString = configuration.GetConnectionString("Sql")
         ?? throw new InvalidOperationException("Connection string 'Sql' not found.");
        services.AddDbContext<AppDbContext>(options =>
        {
            options.UseSqlServer(connectionString);
        });

        services.AddIdentity<AppUser, IdentityRole>(options =>
        {
            options.Password.RequireDigit = false;
            options.Password.RequireLowercase = false;
            options.Password.RequireNonAlphanumeric = false;
            options.Password.RequireUppercase = false;
            options.Password.RequiredLength = 6;
            options.Password.RequiredUniqueChars = 1;
        }).AddEntityFrameworkStores<AppDbContext>()
          .AddDefaultTokenProviders();

        services.AddAuthentication(
            options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            }
        ).AddJwtBearer(JwtBearerDefaults.AuthenticationScheme, options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = false,
                ValidateAudience = false,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(
                    System.Text.Encoding.UTF8.GetBytes(configuration["Jwt:Key"]!)
                ),
                ClockSkew = TimeSpan.Zero
            };
        });

        var multiplexer = ConnectionMultiplexer.Connect(configuration.GetConnectionString("Redis") ?? throw new InvalidOperationException("Connection string 'Redis' not found."));

        // Đăng ký Singleton
        services.AddSingleton<IConnectionMultiplexer>(multiplexer);
        var cloudName = configuration["CloudinarySettings:CloudName"];
        var apiKey = configuration["CloudinarySettings:ApiKey"];
        var apiSecret = configuration["CloudinarySettings:ApiSecret"];

        var account = new Account(cloudName, apiKey, apiSecret);
        var cloudinary = new Cloudinary(account);
        services.AddScoped<IMediaService, MediaService>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddSingleton<ICloudinary, Cloudinary>();
        services.AddScoped<IExamCommentService, ExamCommentService>();
        services.AddScoped<ICourseService, CourseService>();
        services.AddScoped<IIdentityService, IdentityService>();
        services.AddScoped<IStorageService, S3StorageService>();
        services.AddScoped<IMessagePublisher, RabbitMqMessagePublisher>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IJwtService, JwtService>();
        services.AddScoped<IVideoService, VideoService>();
        services.AddScoped<ICouponService, CouponService>();
        services.AddScoped<ICacheService, RedisCacheService>();
        services.AddScoped<ICouponService, CouponService>();
        services.AddScoped<ICartService, CartService>();



        services.AddMapster();


        services.AddScoped<CheckCourseOwnershipFilter>();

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
        return services;
    }
}
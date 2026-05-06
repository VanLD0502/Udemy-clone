using ELearning.Application.Common.Settings;
using ELearning.Common.Settings;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace ELearning.Infrastructure.Configurations;

public static class InfrastructureConfiguration
{
    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<JwtSettings>(configuration.GetSection("Jwt"));
        services.Configure<CloudinaryOptions>(configuration.GetSection("CloudinarySettings"));
        services.Configure<CourseMaintenanceSettings>(configuration.GetSection("CourseMaintenance"));

        services.AddMinIOConfiguration(configuration);
        services.AddIdentityConfiguration(configuration);
        services.AddServiceConfiguration(configuration);
        services.AddMinIOConfiguration(configuration);
        // var cloudName = configuration["CloudinarySettings:CloudName"];
        // var apiKey = configuration["CloudinarySettings:ApiKey"];
        // var apiSecret = configuration["CloudinarySettings:ApiSecret"];

        // var account = new Account(cloudName, apiKey, apiSecret);
        // var cloudinary = new Cloudinary(account);

        // Đăng ký FluentEmail với các thông số SMTP
        services.AddSwaggerConfiguration();
        services.AddSqlServerConfiguration(configuration);
        services.AddHangfireConfiguration(configuration);
        return services;
    }
}

using ELearning.Application.Common.Settings;
using ELearning.Common.Settings;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace ELearning.Infrastructure.Configurations;

public static class InfrastructureConfiguration
{
    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddMinIOConfiguration(configuration);
        services.AddIdentityConfiguration(configuration);
        services.AddServiceConfiguration(configuration);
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

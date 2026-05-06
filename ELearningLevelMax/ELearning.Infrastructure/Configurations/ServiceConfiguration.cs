using ELearning.Application.Common.Settings;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Application.Messaging;
using ELearning.Common.Settings;
using ELearning.Infrastructure.Filters;
using ELearning.Infrastructure.Messaging;
using ELearning.Infrastructure.Repositories;
using ELearning.Infrastructure.Services;
using Mapster;
using MapsterMapper;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PaymentDemo.Core.Services;
using PaymentDemo.Infrastructure.Providers;
using StackExchange.Redis;

namespace ELearning.Infrastructure.Configurations;

public static class ServiceConfiguration
{
    public static void AddServiceConfiguration(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddHttpClient();
        //Đăng kí settings.
        services.Configure<JwtSettings>(configuration.GetSection("Jwt"));
        services.Configure<EmailSettings>(configuration.GetSection("EmailSettings"));

        // Đăng ký các dịch vụ của ứng dụng
        var multiplexer = ConnectionMultiplexer.Connect(configuration.GetConnectionString("Redis") ?? throw new InvalidOperationException("Connection string 'Redis' not found."));
        services.AddSingleton<IConnectionMultiplexer>(multiplexer);


        services.AddScoped<IAssetService, AssetService>();
        services.AddScoped<UnitOfWork>();
        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<UnitOfWork>());
        services.AddScoped<IQueryUnitOfWork>(sp => sp.GetRequiredService<UnitOfWork>());
        services.AddScoped<IIdentityService, IdentityService>();
        services.AddScoped<IStorageService, S3StorageService>();
        services.AddScoped<MessagePublisher>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IJwtService, JwtService>();
        services.AddScoped<IVideoService, VideoService>();
        services.AddScoped<ICacheService, RedisCacheService>();
        services.AddScoped<ICouponCache, CouponCacheService>();
        services.AddScoped<ICouponService, ELearning.Application.Services.CouponService>();
        services.AddScoped<ICartService, ELearning.Application.Services.CartService>();
        services.AddScoped<ICoursePermissionService, CoursePermissionService>();
        services.AddScoped<PaymentStrategyRouter>();
        services.AddSingleton<IPriceMatrixCache, PriceMatrixCache>();
        services.AddScoped<IPaymentProvider, PayPalProvider>();
        services.AddScoped<IPaymentProvider, VNPayProvider>();
        services.AddScoped<IPaymentProvider, StripeCardProvider>();
        services.AddScoped<IPaymentProvider, MockProvider>();
        services.AddScoped<ILocationService, LocationService>();
        services.AddScoped<IEmailService, EmailService>();
        services.AddScoped<IJobService, HangfireJobService>();
        services.AddScoped<IReviewNotificationService, ReviewNotificationService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IAIService, GeminiAIService>();
        services.AddScoped<TopicEnrichmentService>();

        services.AddScoped<ICertificateGenerator, CertificatePdfGenerator>();
        services.AddScoped<ICertificateService, CertificateService>();
        services.AddScoped<IInstructorRevenueService, InstructorRevenueService>();

        var config = TypeAdapterConfig.GlobalSettings;
        // Quét assembly chứa MappingRegister (ELearning.Application)
        config.Scan(typeof(ELearning.Application.Mapping.MappingRegister).Assembly);
        services.AddSingleton(config);
        services.AddScoped<IMapper, ServiceMapper>();
        services.AddSingleton<RabbitMQConnection>();
        services.AddMapster();
        services.AddScoped<CheckCourseOwnershipFilter>();
    }
}

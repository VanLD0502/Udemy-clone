using System.Reflection;
using ELearning.Application.Behaviours;
using ELearning.Application.Interfaces;
using ELearning.Application.Services;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.DependencyInjection;

namespace ELearning.Application.Configurations;

public static class ApplicationConfiguration
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
        services.AddMediatR(cfg =>
        {
            cfg.AddBehavior(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
            // Thay 'Program' bằng một class bất kỳ trong tầng Application của bạn 
            // để nó biết chỗ tìm các Handler (ví dụ: GetVideoQueryHandler)
            cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly());
        });

        //Đăng kí mapper

        services.AddScoped<ICertificateService, CertificateService>();
        services.AddScoped<IInstructorRevenueService, InstructorRevenueService>();
        services.AddScoped<TopicEnrichmentService>();
        services.AddScoped<ICouponService, CouponService >();
        services.AddScoped<ICourseService, CourseService >();


        return services;
    }
}

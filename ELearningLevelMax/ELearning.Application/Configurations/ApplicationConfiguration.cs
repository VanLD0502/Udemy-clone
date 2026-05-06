using System.Reflection;
using ELearning.Application.Behaviours;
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

        return services;
    }
}

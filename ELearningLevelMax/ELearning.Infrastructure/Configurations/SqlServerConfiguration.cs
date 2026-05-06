
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace ELearning.Infrastructure.Configurations;

public static class SqlServerConfiguration
{
    public static void AddSqlServerConfiguration(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("SqlServer") ?? throw new InvalidOperationException("Connection string 'SqlServer' not found.");
        services.AddDbContext<AppDbContext>(options =>
            options.UseSqlServer(connectionString));
    }
}

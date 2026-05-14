using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class AppUserConfiguration : IEntityTypeConfiguration<AppUser>
{
    public void Configure(EntityTypeBuilder<AppUser> builder)
    {
        builder.ToTable("Users");

        builder.Property(u => u.FullName)
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(u => u.AvatarUrl)
            .HasMaxLength(500);

        builder.Property(u => u.HeadLine)
            .HasMaxLength(255);

        builder.Property(u => u.CountryCode)
            .HasMaxLength(10);

        builder.Property(u => u.CurrencyCode)
            .HasMaxLength(10);

        // Common URLs
        builder.Property(u => u.FacebookUrl).HasMaxLength(255);
        builder.Property(u => u.LinkedinUrl).HasMaxLength(255);
        builder.Property(u => u.TikTokUrl).HasMaxLength(255);
        builder.Property(u => u.InstagramUrl).HasMaxLength(255);
        builder.Property(u => u.WebsiteUrl).HasMaxLength(255);
    }
}

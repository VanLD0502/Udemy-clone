using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class BannerConfiguration : IEntityTypeConfiguration<Banner>
{
    public void Configure(EntityTypeBuilder<Banner> builder)
    {
        builder.ToTable("Banners");

        builder.HasOne(b => b.Coupon)
            .WithMany()
            .HasForeignKey(b => b.CouponId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasKey(b => b.Id);

        builder.Property(b => b.Title)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(b => b.Subtitle)
            .HasMaxLength(500)
            .IsRequired();

        builder.Property(b => b.ImageKey)
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(b => b.LinkUrl)
            .HasMaxLength(500);

        builder.Property(b => b.CouponCode)
            .HasMaxLength(50);
            
        builder.Property(b => b.IsActive)
            .HasDefaultValue(true);
            
        builder.Property(b => b.DisplayOrder)
            .HasDefaultValue(0);
    }
}

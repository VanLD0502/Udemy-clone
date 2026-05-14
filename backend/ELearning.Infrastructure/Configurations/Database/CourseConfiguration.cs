using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class CourseConfiguration : IEntityTypeConfiguration<Course>
{
    public void Configure(EntityTypeBuilder<Course> builder)
    {
        builder.ToTable("Courses");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.Title)
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(c => c.Subtitle)
            .HasMaxLength(500);

        builder.Property(c => c.Slug)
            .HasMaxLength(255)
            .IsRequired();

        builder.HasIndex(c => c.Slug)
            .IsUnique();

        builder.Property(c => c.Language)
            .HasMaxLength(50);

        builder.Property(c => c.ThumbnailKey)
            .HasMaxLength(500);

        // Relationships
        builder.HasOne(c => c.Instructor)
            .WithMany()
            .HasForeignKey(c => c.InstructorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(c => c.Category)
            .WithMany()
            .HasForeignKey(c => c.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(c => c.SubCategory)
            .WithMany()
            .HasForeignKey(c => c.SubCategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(c => c.PriceTier)
            .WithMany()
            .HasForeignKey(c => c.PriceTierId)
            .OnDelete(DeleteBehavior.SetNull);
            
        builder.HasOne(c => c.PromoVideoAsset)
            .WithMany()
            .HasForeignKey(c => c.PromoVideoAssetId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

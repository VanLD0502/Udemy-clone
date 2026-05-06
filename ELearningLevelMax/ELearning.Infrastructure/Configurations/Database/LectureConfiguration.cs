using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class LectureConfiguration : IEntityTypeConfiguration<Lecture>
{
    public void Configure(EntityTypeBuilder<Lecture> builder)
    {
        builder.ToTable("Lectures");

        builder.HasKey(l => l.Id);

        builder.Property(l => l.Title)
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(l => l.Description)
            .HasMaxLength(2000);

        builder.HasOne<Course>()
            .WithMany()
            .HasForeignKey(l => l.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(l => l.CourseId);
    }
}

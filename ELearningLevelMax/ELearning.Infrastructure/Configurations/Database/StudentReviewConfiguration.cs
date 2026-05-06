using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class StudentReviewConfiguration : IEntityTypeConfiguration<StudentReview>
{
    public void Configure(EntityTypeBuilder<StudentReview> builder)
    {
        builder.ToTable("StudentReviews");

        builder.HasKey(sr => sr.Id);

        builder.HasOne(sr => sr.Course)
            .WithMany()
            .HasForeignKey(sr => sr.CourseId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(sr => sr.Student)
            .WithMany()
            .HasForeignKey(sr => sr.StudentId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasIndex(sr => new { sr.StudentId, sr.CourseId })
            .IsUnique();
    }
}

using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class LessonProgressConfiguration : IEntityTypeConfiguration<LessonProgress>
{
    public void Configure(EntityTypeBuilder<LessonProgress> builder)
    {
        builder.ToTable("LessonProgresses");

        builder.HasKey(lp => lp.Id);

        builder.HasOne(lp => lp.User)
            .WithMany()
            .HasForeignKey(lp => lp.UserId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(lp => lp.Enrollment)
            .WithMany()
            .HasForeignKey(lp => lp.EnrollmentId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(lp => lp.Lecture)
            .WithMany()
            .HasForeignKey(lp => lp.LectureId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(lp => new { lp.UserId, lp.LectureId })
            .IsUnique();
            
        builder.HasIndex(lp => lp.EnrollmentId);
    }
}

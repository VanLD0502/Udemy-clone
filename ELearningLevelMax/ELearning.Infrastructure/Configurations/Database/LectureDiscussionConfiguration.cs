using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class LectureDiscussionConfiguration : IEntityTypeConfiguration<LectureDiscussion>
{
    public void Configure(EntityTypeBuilder<LectureDiscussion> builder)
    {
        builder.ToTable("LectureDiscussions");

        builder.HasKey(ld => ld.Id);

        builder.Property(ld => ld.Content)
            .IsRequired()
            .HasMaxLength(2000);

        builder.HasOne(ld => ld.Course)
            .WithMany()
            .HasForeignKey(ld => ld.CourseId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ld => ld.Lecture)
            .WithMany()
            .HasForeignKey(ld => ld.LectureId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(ld => ld.User)
            .WithMany()
            .HasForeignKey(ld => ld.UserId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(ld => ld.Parent)
            .WithMany(p => p.Replies)
            .HasForeignKey(ld => ld.ParentId)
            .OnDelete(DeleteBehavior.NoAction);
            
        builder.HasIndex(ld => ld.CourseId);
        builder.HasIndex(ld => ld.LectureId);
        builder.HasIndex(ld => ld.UserId);
    }
}

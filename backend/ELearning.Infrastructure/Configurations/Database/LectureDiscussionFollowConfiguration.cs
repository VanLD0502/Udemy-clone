using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class LectureDiscussionFollowConfiguration : IEntityTypeConfiguration<LectureDiscussionFollow>
{
    public void Configure(EntityTypeBuilder<LectureDiscussionFollow> builder)
    {
        builder.ToTable("LectureDiscussionFollows");

        builder.HasKey(lf => lf.Id);

        builder.HasOne(lf => lf.Discussion)
            .WithMany(d => d.Followers)
            .HasForeignKey(lf => lf.LectureDiscussionId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(lf => lf.User)
            .WithMany()
            .HasForeignKey(lf => lf.UserId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasIndex(lf => new { lf.LectureDiscussionId, lf.UserId }).IsUnique();
    }
}

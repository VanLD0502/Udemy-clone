using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class LectureDiscussionUpvoteConfiguration : IEntityTypeConfiguration<LectureDiscussionUpvote>
{
    public void Configure(EntityTypeBuilder<LectureDiscussionUpvote> builder)
    {
        builder.ToTable("LectureDiscussionUpvotes");

        builder.HasKey(lu => lu.Id);

        builder.HasOne(lu => lu.Discussion)
            .WithMany(d => d.Upvotes)
            .HasForeignKey(lu => lu.LectureDiscussionId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(lu => lu.User)
            .WithMany()
            .HasForeignKey(lu => lu.UserId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasIndex(lu => new { lu.LectureDiscussionId, lu.UserId }).IsUnique();
    }
}

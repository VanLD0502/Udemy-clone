using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class CourseTopicConfiguration : IEntityTypeConfiguration<CourseTopic>
{
    public void Configure(EntityTypeBuilder<CourseTopic> builder)
    {
        builder.ToTable("CourseTopics");

        builder.HasKey(ct => new { ct.CourseId, ct.TopicId });

        builder.HasOne(ct => ct.Course)
            .WithMany(c => c.CourseTopics)
            .HasForeignKey(ct => ct.CourseId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ct => ct.Topic)
            .WithMany(t => t.CourseTopics)
            .HasForeignKey(ct => ct.TopicId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

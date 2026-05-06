using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class CategoryTopicConfiguration : IEntityTypeConfiguration<CategoryTopic>
{
    public void Configure(EntityTypeBuilder<CategoryTopic> builder)
    {
        builder.ToTable("CategoryTopics");

        // Composite Key
        builder.HasKey(ct => new { ct.CategoryId, ct.TopicId });

        // Relationships
        builder.HasOne(ct => ct.Category)
            .WithMany(c => c.CategoryTopics)
            .HasForeignKey(ct => ct.CategoryId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ct => ct.Topic)
            .WithMany(t => t.CategoryTopics)
            .HasForeignKey(ct => ct.TopicId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}


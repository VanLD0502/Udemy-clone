using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class ReviewErrorConfiguration : IEntityTypeConfiguration<ReviewError>
{
    public void Configure(EntityTypeBuilder<ReviewError> builder)
    {
        builder.ToTable("ReviewErrors");

        builder.HasKey(re => re.Id);

        builder.HasOne(re => re.CourseReview)
            .WithMany()
            .HasForeignKey(re => re.CourseReviewId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

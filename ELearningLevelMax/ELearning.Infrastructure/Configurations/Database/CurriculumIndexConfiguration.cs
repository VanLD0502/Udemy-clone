using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class CurriculumIndexConfiguration : IEntityTypeConfiguration<CurriculumIndex>
{
    public void Configure(EntityTypeBuilder<CurriculumIndex> builder)
    {
        builder.ToTable("CurriculumIndexes");

        builder.HasKey(ci => ci.Id);

        builder.Property(ci => ci.Class)
            .HasMaxLength(50)
            .IsRequired();

        builder.HasOne<Course>()
            .WithMany()
            .HasForeignKey(ci => ci.CourseId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(ci => ci.CourseId);
    }
}

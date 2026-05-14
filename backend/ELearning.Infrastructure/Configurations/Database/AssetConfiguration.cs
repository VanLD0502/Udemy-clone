using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class AssetConfiguration : IEntityTypeConfiguration<Asset>
{
    public void Configure(EntityTypeBuilder<Asset> builder)
    {
        builder.ToTable("Assets");

        builder.HasKey(a => a.Id);

        builder.Property(a => a.Title)
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(a => a.Key)
            .HasMaxLength(500)
            .IsRequired();

        builder.Property(a => a.SourceUrl)
            .HasMaxLength(1000);

        builder.HasOne<Lecture>()
            .WithMany(l => l.Assets)
            .HasForeignKey(a => a.LectureId)
            .OnDelete(DeleteBehavior.Cascade);
            
        builder.HasIndex(a => a.LectureId);
    }
}

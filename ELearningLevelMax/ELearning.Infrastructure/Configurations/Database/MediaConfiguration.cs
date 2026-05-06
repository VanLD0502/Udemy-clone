using ELearning.Domain.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class MediaConfiguration : IEntityTypeConfiguration<Media>
{
    public void Configure(EntityTypeBuilder<Media> builder)
    {
        builder.ToTable("Medias");

        builder.HasKey(m => m.Id);

        builder.Property(m => m.Url)
            .HasMaxLength(1000)
            .IsRequired();

        builder.Property(m => m.PublicId)
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(m => m.ContentType)
            .HasMaxLength(100);

        builder.Property(m => m.OwnerId)
            .HasMaxLength(100)
            .IsRequired();
            
        builder.HasIndex(m => m.OwnerId);
        builder.HasIndex(m => m.PublicId);
    }
}

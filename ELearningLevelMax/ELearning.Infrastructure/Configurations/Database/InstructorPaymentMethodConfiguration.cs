using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class InstructorPaymentMethodConfiguration : IEntityTypeConfiguration<InstructorPaymentMethod>
{
    public void Configure(EntityTypeBuilder<InstructorPaymentMethod> builder)
    {
        builder.ToTable("InstructorPaymentMethods");

        builder.HasKey(ipm => ipm.Id);

        builder.Property(ipm => ipm.ProviderValue)
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(ipm => ipm.AccountHolderName)
            .HasMaxLength(255);

        builder.HasOne(ipm => ipm.Instructor)
            .WithMany()
            .HasForeignKey(ipm => ipm.InstructorId)
            .OnDelete(DeleteBehavior.Cascade);
            
        builder.HasIndex(ipm => ipm.InstructorId);
    }
}

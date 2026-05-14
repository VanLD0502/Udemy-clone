using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class PayoutRequestConfiguration : IEntityTypeConfiguration<PayoutRequest>
{
    public void Configure(EntityTypeBuilder<PayoutRequest> builder)
    {
        builder.HasKey(p => p.Id);

        builder.Property(p => p.Amount)
            .HasPrecision(18, 2);

        builder.Property(p => p.BankName)
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(p => p.AccountNumber)
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(p => p.AccountName)
            .HasMaxLength(100)
            .IsRequired();

        builder.HasOne(p => p.Instructor)
            .WithMany()
            .HasForeignKey(p => p.InstructorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Property(p => p.Status)
            .HasConversion<string>();
    }
}

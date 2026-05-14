using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class InstructorWalletConfiguration : IEntityTypeConfiguration<InstructorWallet>
{
    public void Configure(EntityTypeBuilder<InstructorWallet> builder)
    {
        builder.ToTable("InstructorWallets");

        builder.HasKey(x => x.Id);

        builder.HasIndex(x => x.InstructorId)
            .IsUnique();

        builder.Property(x => x.Balance)
            .HasPrecision(18, 2);

        builder.Property(x => x.PendingBalance)
            .HasPrecision(18, 2);

        builder.Property(x => x.TotalEarned)
            .HasPrecision(18, 2);

        builder.Property(x => x.TotalWithdrawn)
            .HasPrecision(18, 2);

        builder.HasOne(x => x.Instructor)
            .WithOne()
            .HasForeignKey<InstructorWallet>(x => x.InstructorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.Transactions)
            .WithOne(x => x.Wallet)
            .HasForeignKey(x => x.WalletId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class PayoutRequestConfiguration : IEntityTypeConfiguration<PayoutRequest>
{
    public void Configure(EntityTypeBuilder<PayoutRequest> builder)
    {
        builder.ToTable("PayoutRequests");

        builder.HasKey(pr => pr.Id);

        builder.HasOne(pr => pr.Instructor)
            .WithMany()
            .HasForeignKey(pr => pr.InstructorId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(pr => pr.PaymentMethod)
            .WithMany()
            .HasForeignKey(pr => pr.InstructorPaymentMethodId)
            .OnDelete(DeleteBehavior.NoAction);
            
        builder.HasIndex(pr => pr.InstructorId);
    }
}

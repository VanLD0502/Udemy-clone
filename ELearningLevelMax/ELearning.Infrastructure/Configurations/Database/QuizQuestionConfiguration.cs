using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ELearning.Infrastructure.Configurations.Database;

public class QuizQuestionConfiguration : IEntityTypeConfiguration<QuizQuestion>
{
    public void Configure(EntityTypeBuilder<QuizQuestion> builder)
    {
        builder.ToTable("QuizQuestions");

        builder.HasKey(qq => qq.Id);

        builder.Property(qq => qq.Content)
            .IsRequired();

        builder.Property(qq => qq.OptionsJson)
            .IsRequired();

        builder.Property(qq => qq.CorrectIndicesJson)
            .IsRequired();

        builder.Property(qq => qq.Explanation)
            .HasMaxLength(2000);

        builder.HasOne<Quiz>()
            .WithMany(q => q.Questions)
            .HasForeignKey(qq => qq.QuizId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

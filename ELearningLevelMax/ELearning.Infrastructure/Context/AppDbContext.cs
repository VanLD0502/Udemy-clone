using ELearning.Domain.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using ELearning.Domain.Common;
using ELearning.Models.Entities;
using Coupon = ELearning.Models.Entities.Coupon;
namespace ELearning.Infrastructure.Context
{
    public class AppDbContext : IdentityDbContext<AppUser>
    {
        public DbSet<AuthToken> AuthTokens { get; set; }
        public DbSet<Exam> Exams { get; set; }
        public DbSet<AttemptExam> AttemptExams { get; set; }
        public DbSet<ExamComment> ExamComments { get; set; }
        public DbSet<CourseDraft> CourseDrafts { get; set; }
        public DbSet<Course> Courses { get; set; }
        public DbSet<Media> Medias { get; set; }
        public DbSet<Asset> Assets { get; set; }
        public DbSet<PriceTier> PriceTiers { get; set; }
        public DbSet<CurrencyConfig> CurrencyConfigs { get; set; }
        public DbSet<Coupon> Coupons { get; set; }
        public DbSet<CourseReview> CourseReviews { get; set; }
        public DbSet<ReviewError> ReviewErrors { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<CourseSection> Sections { get; set; }
        public DbSet<Lesson> Lessons { get; set; }

        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {

        }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);
            // Add any additional configuration here

            builder.Entity<AppUser>(entity =>
            {
                entity.ToTable(name: "Users");
            });

            builder.Entity<AuthToken>(entity =>
            {
                entity.ToTable(name: "AuthTokens");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Token).IsRequired();
                entity.Property(e => e.ExpiresAt).IsRequired();
                entity.HasOne<AppUser>().//AuthToken có một AppUser
                    WithMany().// AppUser có nhiều AuthToken
                    HasForeignKey(e => e.UserId). // Khóa ngoại là UserId
                    IsRequired();// Bắt buộc
            });

            builder.Entity<Exam>(entity =>
            {
                entity.HasKey(e => e.Id);
            });

            builder.Entity<AttemptExam>()
            .HasOne(ae => ae.User)
            .WithMany() // Vì AppUser của bạn không có thuộc tính AttemptExams
            .HasForeignKey(ae => ae.UserId)
            .OnDelete(DeleteBehavior.NoAction); // Chặn đường xóa trực tiếp này lại

            builder.Entity<ExamComment>()
            .HasOne(c => c.User)
            .WithMany()
            .HasForeignKey(c => c.UserId)
            .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<Course>()
            .Property(c => c.DiscountPrice)
            .HasPrecision(18, 2); // 18 chữ số, 2 chữ số sau dấu phẩy

            // Cấu hình cho bảng CurrencyConfig
            builder.Entity<CurrencyConfig>()
                .Property(c => c.ExchangeRate)
                .HasPrecision(18, 4);



        }
    }
}

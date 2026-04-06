using ELearning.Domain.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using ELearning.Domain.Common;
using ELearning.Models.Entities;
using Coupon = ELearning.Models.Entities.Coupon;
using Microsoft.AspNetCore.Identity;
using ELearning.Domain.Entities.Cart;
using ELearning.Models.Entities.Courses;
namespace ELearning.Infrastructure.Context
{
    public class AppDbContext : IdentityDbContext<AppUser, IdentityRole<long>, long>
    {
        public DbSet<AuthToken> AuthTokens { get; set; }
        public DbSet<Exam> Exams { get; set; }
        public DbSet<AttemptExam> AttemptExams { get; set; }
        public DbSet<ExamComment> ExamComments { get; set; }
        public DbSet<Course> Courses { get; set; }
        public DbSet<Media> Medias { get; set; }
        public DbSet<Asset> Assets { get; set; }
        public DbSet<PriceTier> PriceTiers { get; set; }
        public DbSet<Currency> Currencies { get; set; }
        public DbSet<Coupon> Coupons { get; set; }
        public DbSet<CourseReview> CourseReviews { get; set; }
        public DbSet<ReviewError> ReviewErrors { get; set; }
        public DbSet<Category> Categories { get; set; }


        public DbSet<Lecture> Lectures { get; set; }
        public DbSet<Quiz> Quizzes { get; set; }
        public DbSet<Chapter> Chapters { get; set; }
        public DbSet<CurriculumIndex> CurriculumIndexes { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<Cart> Carts { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Payment> Payments { get; set; }
        public DbSet<Enrollment> Enrollments { get; set; }
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }
        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            foreach (var property in builder.Model.GetEntityTypes()
    .SelectMany(t => t.GetProperties())
    .Where(p => p.ClrType == typeof(decimal) || p.ClrType == typeof(decimal?)))
            {
                property.SetColumnType("decimal(18,2)");
            }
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


            // Cấu hình cho bảng CurrencyConfig
            builder.Entity<Currency>()
                .Property(c => c.ExchangeRate)
                .HasPrecision(18, 4);


        }
    }
}

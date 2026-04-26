using ELearning.Domain.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using ELearning.Domain.Common;
using ELearning.Models.Entities;
using Microsoft.AspNetCore.Identity;
using ELearning.Domain.Entities.Cart;
using ELearning.Models.Entities.Courses;
namespace ELearning.Infrastructure.Context
{
    public class AppDbContext : IdentityDbContext<AppUser, IdentityRole<long>, long>
    {
        public DbSet<AuthToken> AuthTokens { get; set; }
        public DbSet<Course> Courses { get; set; }
        public DbSet<Media> Medias { get; set; }
        public DbSet<Asset> Assets { get; set; }
        public DbSet<PriceTier> PriceTiers { get; set; }
        public DbSet<Currency> Currencies { get; set; }
        public DbSet<Coupon> Coupons { get; set; }
        public DbSet<CourseReview> CourseReviews { get; set; }
        public DbSet<ReviewError> ReviewErrors { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Topic> Topics { get; set; }
        public DbSet<CourseTopic> CourseTopics { get; set; }
        public DbSet<CategoryTopic> CategoryTopics { get; set; }


        public DbSet<Lecture> Lectures { get; set; }
        public DbSet<Quiz> Quizzes { get; set; }
        public DbSet<QuizQuestion> QuizQuestions { get; set; }
        public DbSet<QuizAttempt> QuizAttempts { get; set; }
        public DbSet<Chapter> Chapters { get; set; }
        public DbSet<CurriculumIndex> CurriculumIndexes { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<Cart> Carts { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Payment> Payments { get; set; }
        public DbSet<Enrollment> Enrollments { get; set; }
        public DbSet<Notification> Notifications { get; set; }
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

            builder.Entity<Quiz>(entity =>
            {
                entity.HasKey(e => e.Id);
            });

            builder.Entity<QuizAttempt>()
            .HasOne(ae => ae.User)
            .WithMany()
            .HasForeignKey(ae => ae.UserId)
            .OnDelete(DeleteBehavior.NoAction);



            // Cấu hình cho bảng CurrencyConfig
            builder.Entity<Currency>()
                .Property(c => c.ExchangeRate)
                .HasPrecision(18, 4);

            // Cấu hình bảng trung gian CourseTopic
            builder.Entity<CourseTopic>()
                .HasKey(ct => new { ct.CourseId, ct.TopicId });

            builder.Entity<CourseTopic>()
                .HasOne(ct => ct.Course)
                .WithMany(c => c.CourseTopics)
                .HasForeignKey(ct => ct.CourseId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<CourseTopic>()
                .HasOne(ct => ct.Topic)
                .WithMany(t => t.CourseTopics)
                .HasForeignKey(ct => ct.TopicId)
                .OnDelete(DeleteBehavior.Cascade);

            // Cấu hình N-N giữa Category và Topic
            builder.ApplyConfiguration(new Configurations.CategoryTopicConfiguration());
        }
    }
}

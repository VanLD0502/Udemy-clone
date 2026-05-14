using ELearning.Domain.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using ELearning.Domain.Common;
using Microsoft.AspNetCore.Identity;
using ELearning.Domain.Entities.Cart;
using System.Reflection;
namespace ELearning.Infrastructure.Context
{
    public class AppDbContext : IdentityDbContext<AppUser, IdentityRole<long>, long>
    {
        public DbSet<AuthToken> AuthTokens { get; set; }
        public DbSet<Course> Courses { get; set; }
        public DbSet<Banner> Banners { get; set; }
        public DbSet<Media> Medias { get; set; }
        public DbSet<Asset> Assets { get; set; }
        public DbSet<PriceTier> PriceTiers { get; set; }
        public DbSet<Currency> Currencies { get; set; }
        public DbSet<Coupon> Coupons { get; set; }
        public DbSet<CourseReview> CourseReviews { get; set; }
        public DbSet<StudentReview> StudentReviews { get; set; }
        public DbSet<CourseRatingSummary> CourseRatingSummaries { get; set; }
        public DbSet<LectureDiscussion> LectureDiscussions { get; set; }
        public DbSet<LectureDiscussionUpvote> LectureDiscussionUpvotes { get; set; }
        public DbSet<LectureDiscussionFollow> LectureDiscussionFollows { get; set; }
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
        public DbSet<InstructorPaymentMethod> InstructorPaymentMethods { get; set; }
        public DbSet<LessonProgress> LessonProgresses { get; set; }
        public DbSet<Certificate> Certificates { get; set; }
        public DbSet<PayoutRequest> PayoutRequests { get; set; }
        public DbSet<InstructorWallet> InstructorWallets { get; set; }
        public DbSet<WalletTransaction> WalletTransactions { get; set; }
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

            builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
        }
    }
}


using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;

namespace ELearning.Infrastructure.Services;

public class CertificateService : ICertificateService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICertificateGenerator _certificateGenerator;
    private readonly IStorageService _storageService;

    private const string CertificateBucket = "certificates";

    public CertificateService(
        IUnitOfWork unitOfWork,
        ICertificateGenerator certificateGenerator,
        IStorageService storageService)
    {
        _unitOfWork = unitOfWork;
        _certificateGenerator = certificateGenerator;
        _storageService = storageService;
    }

    public async Task TryIssueCertificateAsync(long userId, long courseId)
    {
        try
        {
            // 1. Check if certificate already exists
            var existing = await _unitOfWork.Repository<Certificate>().FirstOrDefaultAsync(
                c => c.UserId == userId && c.CourseId == courseId);
            if (existing != null) return; // Already issued

            // 2. Get enrollment
            var enrollment = await _unitOfWork.Repository<Enrollment>().FirstOrDefaultAsync(
                e => e.UserId == userId && e.CourseId == courseId);
            if (enrollment == null || enrollment.CompletedAt == null) return; // Not completed

            // 3. Get course details
            var course = await _unitOfWork.Repository<Course>().GetByIdAsync(courseId);
            if (course == null) return;

            // 4. Check quiz requirement: if course has quizzes, at least one must be passed
            var quizzes = await _unitOfWork.Repository<Quiz>()
                .GetAllAsync(q => q.CourseId == courseId && q.IsActive);

            if (quizzes.Any())
            {
                var hasPassedQuiz = await _unitOfWork.Repository<QuizAttempt>()
                    .AnyAsync(qa => qa.UserId == userId
                        && quizzes.Select(q => q.Id).Contains(qa.QuizId)
                        && qa.Passed);
                if (!hasPassedQuiz) return; // Quiz not passed yet
            }

            // 5. Get student and instructor info
            var student = await _unitOfWork.Repository<AppUser>().GetByIdAsync(userId);
            var instructor = await _unitOfWork.Repository<AppUser>().GetByIdAsync(course.InstructorId);
            if (student == null || instructor == null) return;

            // 6. Get curriculum (chapter titles)
            var chapters = await _unitOfWork.Repository<Chapter>()
                .GetAllAsync(ch => ch.CourseId == courseId);
            var curriculumItems = chapters.Select(ch => ch.Title).ToList();

            // 7. Generate certificate
            var certificateNumber = Guid.NewGuid().ToString("N"); // 32-char hex
            var issuedAt = DateTime.UtcNow;

            var pdfBytes = await _certificateGenerator.GenerateAsync(
                studentName: student.FullName ?? "Student",
                courseName: course.Title ?? "Course",
                instructorName: instructor.FullName ?? "Instructor",
                certificateNumber: certificateNumber,
                issuedAt: issuedAt,
                curriculumItems: curriculumItems
            );

            // 8. Upload PDF to MinIO
            var storageKey = $"{certificateNumber}.pdf";
            using var stream = new MemoryStream(pdfBytes);
            await _storageService.UploadAsync(CertificateBucket, storageKey, stream, "application/pdf");

            // 9. Save certificate record
            var certificate = new Certificate
            {
                UserId = userId,
                CourseId = courseId,
                EnrollmentId = enrollment.Id,
                CertificateNumber = certificateNumber,
                PdfStorageKey = storageKey,
                IssuedAt = issuedAt,
                CreatedAt = DateTime.UtcNow
            };

            _unitOfWork.Repository<Certificate>().Add(certificate);
            await _unitOfWork.SaveChangesAsync();

            // 10. (Optional) Send notification
            var notification = new Notification
            {
                UserId = userId,
                Type = NotificationType.System,
                Title = "🎉 Certificate Issued!",
                Message = $"Congratulations! Your certificate for \"{course.Title}\" is ready.",
                TargetId = certificate.Id,
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };
            _unitOfWork.Repository<Notification>().Add(notification);
            await _unitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[CertificateService] Error issuing certificate for User={userId}, Course={courseId}: {ex.Message}");
        }
    }
}


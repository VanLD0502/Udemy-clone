using System.Text.Json;
using System.Text.RegularExpressions;
using System.Text;
using ELearning.Application.Common;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using ELearning.Application.Features.Courses.Commands.CreateCourse;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.CreateCourse
{
    public class CreateCourseHandler : IRequestHandler<CreateCourseCommand, Result<string>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IIdentityService _identityService;

        public CreateCourseHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
        {
            _unitOfWork = unitOfWork;
            _identityService = identityService;
        }
        public async Task<Result<string>> Handle(CreateCourseCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var course = new Course
                {
                    InstructorId = _identityService.GetUserId(),
                    Title = request.Title,
                    Slug = Slugify(request.Title),
                    CategoryId = request.CategoryId,
                    Status = CourseStatus.Draft
                };
                _unitOfWork.Repository<Course>().Add(course);
                await _unitOfWork.SaveChangesAsync();
                return Result<string>.Success(course.Id.ToString());
            }
            catch (Exception)
            {
                return Result<string>.Failure("An error occurred while creating the course.");
            }
        }

        private string Slugify(string? title)
        {
            if (string.IsNullOrEmpty(title)) return Guid.NewGuid().ToString();

            // Chuyển sang chữ thường và loại bỏ khoảng trắng dư thừa
            string slug = title.ToLowerInvariant().Trim();

            // Loại bỏ dấu tiếng Việt (tùy chọn nhưng nên có để URL sạch)
            slug = RemoveDiacritics(slug);

            // Thay thế khoảng trắng và ký tự đặc biệt (bao gồm dấu chấm) bằng dấu gạch ngang
            slug = Regex.Replace(slug, @"[^a-z0-9\s-]", ""); // Loại bỏ ký tự không phải chữ/số/khoảng trắng/gạch ngang
            slug = Regex.Replace(slug, @"[\s.]+", "-");      // Thay khoảng trắng/dấu chấm bằng gạch ngang
            slug = Regex.Replace(slug, @"-+", "-");          // Loại bỏ gạch ngang lặp lại

            return slug.Trim('-');
        }

        private string RemoveDiacritics(string text)
        {
            var normalizedString = text.Normalize(NormalizationForm.FormD);
            var stringBuilder = new StringBuilder();

            foreach (var c in normalizedString)
            {
                var unicodeCategory = System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c);
                if (unicodeCategory != System.Globalization.UnicodeCategory.NonSpacingMark)
                {
                    stringBuilder.Append(c);
                }
            }

            return stringBuilder.ToString().Normalize(NormalizationForm.FormC);
        }
    }
}
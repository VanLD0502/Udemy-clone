using ELearning.Application.Features.Courses.DTOs;

using ELearning.Application.Common;

using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetCourseValidation;

public record GetCourseValidationQuery(long CourseId) : IRequest<Result<CourseValidationResultDto>>;

public class GetCourseValidationHandler : IRequestHandler<GetCourseValidationQuery, Result<CourseValidationResultDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetCourseValidationHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<CourseValidationResultDto>> Handle(GetCourseValidationQuery request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>()
            .FirstOrDefaultAsync(c => c.Id == request.CourseId,
                                 includes: c => c.PriceTier!);

        if (course == null) return Result<CourseValidationResultDto>.Failure("Không tìm thấy khóa học.");

        var lectures = await _unitOfWork.Repository<Lecture>()
            .GetAllAsync(l => l.CourseId == request.CourseId,
                         includes: l => l.Assets);

        var result = new CourseValidationResultDto();

        // 1. Thông tin cơ bản (Basic Info)
        var basicInfo = new ValidationSectionDto
        {
            SectionName = "Thông tin cơ bản",
            PagePath = "basic-info"
        };

        if (string.IsNullOrWhiteSpace(course.Title) || course.Title.Length > 60)
            basicInfo.IncompleteItems.Add("Tiêu đề phải có nội dung và không vượt quá 60 ký tự");

        if (course.CategoryId == null)
            basicInfo.IncompleteItems.Add("Vui lòng chọn danh mục chính cho khóa học");

        if (course.SubCategoryId == null)
            basicInfo.IncompleteItems.Add("Vui lòng chọn danh mục con cho khóa học");

        if (string.IsNullOrWhiteSpace(course.Description))
            basicInfo.IncompleteItems.Add("Vui lòng nhập mô tả cho khóa học");
        else
        {
            var stripped = System.Text.RegularExpressions.Regex.Replace(course.Description, "<.*?>", " ");
            var plainText = System.Net.WebUtility.HtmlDecode(stripped).Trim();
            var wordCount = plainText.Split(new[] { ' ', '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries).Length;
            if (wordCount < 200)
                basicInfo.IncompleteItems.Add("Mô tả khóa học phải có ít nhất 200 từ");
        }

        if (string.IsNullOrWhiteSpace(course.ThumbnailKey))
            basicInfo.IncompleteItems.Add("Vui lòng tải lên hình thu nhỏ (thumbnail) cho khóa học");

        if (basicInfo.IncompleteItems.Any())
            result.Sections.Add(basicInfo);

        // 1.5. Đối tượng học viên (Intended Learners)
        var intendedLearners = new ValidationSectionDto
        {
            SectionName = "Đối tượng học viên",
            PagePath = "intended-learners"
        };

        var whatYouWillLearnList = new List<string>();
        if (!string.IsNullOrWhiteSpace(course.WhatYouWillLearn))
        {
            try { whatYouWillLearnList = System.Text.Json.JsonSerializer.Deserialize<List<string>>(course.WhatYouWillLearn) ?? new(); } catch { }
        }

        var requirementsList = new List<string>();
        if (!string.IsNullOrWhiteSpace(course.Requirements))
        {
            try { requirementsList = System.Text.Json.JsonSerializer.Deserialize<List<string>>(course.Requirements) ?? new(); } catch { }
        }

        var whoIsForList = new List<string>();
        if (!string.IsNullOrWhiteSpace(course.WhoIsCourseFor))
        {
            try { whoIsForList = System.Text.Json.JsonSerializer.Deserialize<List<string>>(course.WhoIsCourseFor) ?? new(); } catch { }
        }

        if (whatYouWillLearnList.Count < 4)
            intendedLearners.IncompleteItems.Add("Vui lòng nhập ít nhất 4 mục tiêu hoặc kết quả học tập");

        if (requirementsList.Count == 0)
            intendedLearners.IncompleteItems.Add("Vui lòng cung cấp ít nhất 1 yêu cầu hoặc điều kiện tiên quyết");

        if (whoIsForList.Count == 0)
            intendedLearners.IncompleteItems.Add("Vui lòng mô tả ít nhất 1 đối tượng học viên mục tiêu");

        if (intendedLearners.IncompleteItems.Any())
            result.Sections.Add(intendedLearners);

        // 2. Chương trình giảng dạy (Curriculum)
        var curriculum = new ValidationSectionDto
        {
            SectionName = "Chương trình giảng dạy",
            PagePath = "curriculum"
        };

        if (lectures.Count < 5)
        {
            curriculum.IncompleteItems.Add("Khóa học phải có ít nhất 5 bài giảng");
        }
        bool allHaveContent = true;
        bool allHaveVideos = true;
        bool allProcessed = true;

        foreach (var lecture in lectures)
        {
            var videoAsset = lecture.Assets.FirstOrDefault(a => a.AssetType == AssetType.Video);
            if (videoAsset == null)
            {
                allHaveVideos = false;
            }
            else if (videoAsset.Status != AssetStatus.Success)
            {
                allProcessed = false;
            }

            if (lecture.Assets.Count == 0 && string.IsNullOrWhiteSpace(lecture.Description))
                allHaveContent = false;
        }

        if (!allHaveVideos)
        {
            // curriculum.IncompleteItems.Add("Mỗi bài giảng video phải có một video hợp lệ");
        }
        if (!allProcessed)
        {
            // curriculum.IncompleteItems.Add("Tất cả các video phải được xử lý xong trước khi gửi");
        }
        if (course.VideoLength < 1800)
        {// 30 minutes
         //     curriculum.IncompleteItems.Add("Tổng thời lượng video phải đạt ít nhất 30 phút");
        }
        if (!allHaveContent)
        {
            // curriculum.IncompleteItems.Add("Tất cả các bài giảng phải có nội dung (video hoặc tài liệu)");
        }
        if (curriculum.IncompleteItems.Any())
            result.Sections.Add(curriculum);

        // 3. Giá cả (Pricing)
        var pricing = new ValidationSectionDto
        {
            SectionName = "Giá cả",
            PagePath = "pricing"
        };

        if (course.PriceTierId == null)
            pricing.IncompleteItems.Add("Chưa chọn mức giá cho khóa học");

        if (pricing.IncompleteItems.Any())
            result.Sections.Add(pricing);

        result.IsEligible = !result.Sections.Any();

        return Result<CourseValidationResultDto>.Success(result);
    }

}





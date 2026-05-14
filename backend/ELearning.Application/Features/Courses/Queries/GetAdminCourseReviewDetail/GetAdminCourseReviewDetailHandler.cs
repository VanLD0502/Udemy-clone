using ELearning.Application.Features.Admin.DTOs;
using ELearning.Application.Common;

using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Courses.Queries.GetAdminCourseReviewDetail;

public record GetAdminCourseReviewDetailQuery(long CourseId) : IRequest<Result<AdminCourseReviewDetailDto>>;

public class GetAdminCourseReviewDetailHandler : IRequestHandler<GetAdminCourseReviewDetailQuery, Result<AdminCourseReviewDetailDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly UserManager<AppUser> _userManager;

    public GetAdminCourseReviewDetailHandler(IUnitOfWork unitOfWork, UserManager<AppUser> userManager)
    {
        _unitOfWork = unitOfWork;
        _userManager = userManager;
    }

    public async Task<Result<AdminCourseReviewDetailDto>> Handle(GetAdminCourseReviewDetailQuery request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(
            c => c.Id == request.CourseId,
            null,
            c => c.PriceTier!);

        if (course == null)
        {
            return Result<AdminCourseReviewDetailDto>.Failure("Course not found.", StatusCode.NotFound);
        }

        var instructor = await _userManager.FindByIdAsync(course.InstructorId.ToString());
        var subtitle = string.IsNullOrWhiteSpace(course.Subtitle)
            ? "Course subtitle is not set yet."
            : course.Subtitle!;
        var lastUpdatedAt = course.UpdatedAt ?? course.CreatedAt ?? DateTime.UtcNow;

        var category = course.CategoryId.HasValue 
            ? await _unitOfWork.Repository<Category>().FirstOrDefaultAsync(c => c.Id == course.CategoryId.Value)
            : null;
        var subCategory = course.SubCategoryId.HasValue
            ? await _unitOfWork.Repository<Category>().FirstOrDefaultAsync(c => c.Id == course.SubCategoryId.Value)
            : null;

        var activeReview = await _unitOfWork.Repository<CourseReview>().FirstOrDefaultAsync(
            r => r.CourseId == request.CourseId && r.Status == Domain.Enums.ReviewStatus.Reviewing,
            q => q.OrderByDescending(r => r.CreatedAt));

        var dto = new AdminCourseReviewDetailDto
        {
            Id = course.Id,
            Title = course.Title ?? string.Empty,
            Subtitle = subtitle,
            Description = course.Description ?? string.Empty,
            Language = string.IsNullOrWhiteSpace(course.Language) ? "English" : course.Language!,
            LastUpdated = lastUpdatedAt.ToString("MM/yyyy"),
            InstructorName = !string.IsNullOrWhiteSpace(instructor?.FullName)
                ? instructor!.FullName
                : (instructor?.UserName ?? "Unknown Instructor"),
            InstructorHeadline = instructor?.HeadLine ?? string.Empty,
            InstructorBio = instructor?.Bio ?? string.Empty,
            InstructorAvatarUrl = instructor?.AvatarUrl ?? string.Empty,
            ThumbnailUrl = course.ThumbnailKey ?? string.Empty,
            PromoVideoUrl = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
            PriceText = course.PriceTier != null ? $"${course.PriceTier.Price:0.00}" : "$0.00",
            Requirements = course.Requirements ?? "[]",
            WhatYouWillLearn = course.WhatYouWillLearn ?? "[]",
            CategoryName = category?.Name ?? string.Empty,
            SubCategoryName = subCategory?.Name ?? string.Empty,
            SavedFeedback = activeReview?.ReviewFeedback
        };

        return Result<AdminCourseReviewDetailDto>.Success(dto);
    }
}





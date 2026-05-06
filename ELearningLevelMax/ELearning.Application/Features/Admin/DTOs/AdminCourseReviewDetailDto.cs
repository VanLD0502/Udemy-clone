

namespace ELearning.Application.Features.Admin.DTOs;

public class AdminCourseReviewDetailDto
{
    public long Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Language { get; set; } = "English";
    public string LastUpdated { get; set; } = string.Empty;
    public string InstructorName { get; set; } = "Unknown Instructor";
    public string InstructorHeadline { get; set; } = string.Empty;
    public string InstructorBio { get; set; } = string.Empty;
    public string InstructorAvatarUrl { get; set; } = string.Empty;
    public string ThumbnailUrl { get; set; } = string.Empty;
    public string PromoVideoUrl { get; set; } = string.Empty;
    public string PriceText { get; set; } = "$0.00";
    public string Requirements { get; set; } = "[]";
    public string WhatYouWillLearn { get; set; } = "[]";
    public string CategoryName { get; set; } = string.Empty;
    public string SubCategoryName { get; set; } = string.Empty;
    public string? SavedFeedback { get; set; }
}








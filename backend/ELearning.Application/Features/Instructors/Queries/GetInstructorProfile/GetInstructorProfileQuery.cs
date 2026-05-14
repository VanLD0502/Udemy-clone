using ELearning.Application.Common;
using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Features.Instructors.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Instructors.Queries.GetInstructorProfile;

public record GetInstructorProfileQuery(long InstructorId) : IRequest<Result<InstructorProfileDto>>;

public class GetInstructorProfileHandler : IRequestHandler<GetInstructorProfileQuery, Result<InstructorProfileDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly UserManager<AppUser> _userManager;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly IIdentityService _identityService;

    public GetInstructorProfileHandler(
        IUnitOfWork unitOfWork,
        UserManager<AppUser> userManager,
        IPriceMatrixCache priceMatrixCache,
        IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _userManager = userManager;
        _priceMatrixCache = priceMatrixCache;
        _identityService = identityService;
    }

    public async Task<Result<InstructorProfileDto>> Handle(GetInstructorProfileQuery request, CancellationToken cancellationToken)
    {
        try
        {
            // 1. Fetch instructor user data
            var user = await _userManager.FindByIdAsync(request.InstructorId.ToString());
            if (user == null)
            {
                return Result<InstructorProfileDto>.Failure("Instructor not found.", StatusCode.NotFound);
            }

            // 2. Aggregate statistics through specialized repository (DB-level logic)
            var stats = await _unitOfWork.CourseRepository.GetInstructorStatsAsync(request.InstructorId, cancellationToken);

            // 3. Fetch top courses for display
            var topCourses = await _unitOfWork.CourseRepository.GetCoursesByInstructorIdAsync(request.InstructorId, 8, cancellationToken);

            // 4. Map to DTO following project glue-logic style
            var currencyCode = _identityService.GetCurrencyCode();

            var courseDtos = topCourses.Select(c => new CourseDto
            {
                Id = c.Id,
                Title = c.Title ?? "",
                Slug = c.Slug ?? "",
                ThumbnailKey = c.ThumbnailKey ?? "",
                InstructorName = user.FullName,
                Level = c.Level,
                IsPaid = c.IsPaid ?? false,
                PriceInfo = _priceMatrixCache.GetPriceResponse(c.PriceTierId ?? 0, currencyCode),
                Rating = c.Rating ?? 0,
                ReviewCount = c.NumReviews ?? 0,
                VideoLength = c.VideoLength
            }).ToList();

            var profileDto = new InstructorProfileDto
            {
                Id = user.Id,
                FullName = user.FullName,
                HeadLine = user.HeadLine,
                Bio = user.Bio,
                AvatarUrl = user.AvatarUrl,
                FacebookUrl = user.FacebookUrl,
                LinkedinUrl = user.LinkedinUrl,
                TikTokUrl = user.TikTokUrl,
                InstagramUrl = user.InstagramUrl,
                WebsiteUrl = user.WebsiteUrl,
                TotalStudents = stats.TotalStudents,
                TotalReviews = stats.TotalReviews,
                AverageRating = Math.Round(stats.AverageRating, 1),
                TotalCourses = stats.TotalCourses,
                Courses = courseDtos
            };

            return Result<InstructorProfileDto>.Success(profileDto);
        }
        catch (Exception ex)
        {
            return Result<InstructorProfileDto>.Failure($"An error occurred while fetching instructor profile: {ex.Message}");
        }
    }
}

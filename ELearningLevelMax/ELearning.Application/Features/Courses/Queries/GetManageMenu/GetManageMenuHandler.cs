
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using MediatR;
public record GetManageMenuQuery(long CourseId) : IRequest<Result<ManageMenuDto>>;

public class GetManageMenuHandler : IRequestHandler<GetManageMenuQuery, Result<ManageMenuDto>>
{
    private readonly ICoursePermissionService _coursePermissionService;

    public GetManageMenuHandler(ICoursePermissionService coursePermissionService)
    {
        _coursePermissionService = coursePermissionService;
    }

    public async Task<Result<ManageMenuDto>> Handle(GetManageMenuQuery request, CancellationToken cancellationToken)
    {
        var courseResult = await _coursePermissionService.EnsureInstructorCourse(request.CourseId);
        if (!courseResult.IsSuccess) return Result<ManageMenuDto>.Failure(courseResult.Message);

        var course = courseResult.Data;

        bool basicInfoComplete = IsBasicInfoComplete(course!);
        bool curriculumComplete = IsCurriculumComplete(course!);
        bool pricingComplete = IsPricingComplete(course!);

        return Result<ManageMenuDto>.Success(new ManageMenuDto
        {
            BasicInfo = basicInfoComplete,
            Curriculum = curriculumComplete,
            Pricing = pricingComplete
        });
    }

    private bool IsBasicInfoComplete(Course course)
    {
        return !string.IsNullOrWhiteSpace(course.Title)
            && !string.IsNullOrWhiteSpace(course.Description)
            && course.CategoryId != null
            && course.SubCategoryId != null
            && !string.IsNullOrWhiteSpace(course.ThumbnailKey)
            && course.Level != null;
    }

    private bool IsCurriculumComplete(Course course)
    {
        return course.VideoLength > 0;
    }

    private bool IsPricingComplete(Course course)
    {
        return course.IsPaid == false || course.PriceTierId != null;
    }
}
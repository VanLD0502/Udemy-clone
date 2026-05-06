using ELearning.Application.Interfaces;
using ELearning.Application.Common;
using MediatR;
using ELearning.Application.Features.Courses.DTOs;

namespace ELearning.Application.Features.Courses.Queries.GetManageMenu;

public record GetManageMenuQuery(long CourseId) : IRequest<Result<ManageMenuDto>>;

public class GetManageMenuHandler : IRequestHandler<GetManageMenuQuery, Result<ManageMenuDto>>
{
    private readonly ICoursePermissionService _coursePermissionService;
    private readonly IMediator _mediator;

    public GetManageMenuHandler(ICoursePermissionService coursePermissionService, IMediator mediator)
    {
        _coursePermissionService = coursePermissionService;
        _mediator = mediator;
    }

    public async Task<Result<ManageMenuDto>> Handle(GetManageMenuQuery request, CancellationToken cancellationToken)
    {
        var courseResult = await _coursePermissionService.EnsureInstructorCourse(request.CourseId);
        if (!courseResult.IsSuccess) return Result<ManageMenuDto>.Failure(courseResult.Message);

        var validationResultResponse = await _mediator.Send(new ELearning.Application.Features.Courses.Queries.GetCourseValidation.GetCourseValidationQuery(request.CourseId), cancellationToken);

        if (!validationResultResponse.IsSuccess) return Result<ManageMenuDto>.Failure(validationResultResponse.Message);

        var validationResult = validationResultResponse.Data;

        bool intendedLearnersComplete = !validationResult!.Sections.Any(s => s.PagePath == "intended-learners");
        bool basicInfoComplete = !validationResult.Sections.Any(s => s.PagePath == "basic-info");
        bool curriculumComplete = !validationResult.Sections.Any(s => s.PagePath == "curriculum");
        bool pricingComplete = !validationResult.Sections.Any(s => s.PagePath == "pricing");

        return Result<ManageMenuDto>.Success(new ManageMenuDto
        {
            IntendedLearners = intendedLearnersComplete,
            BasicInfo = basicInfoComplete,
            Curriculum = curriculumComplete,
            Pricing = pricingComplete,
            Promotions = true
        });
    }

}




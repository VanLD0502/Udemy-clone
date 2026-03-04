using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetCourseDraft;

public class GetCourseDraftHandler : IRequestHandler<GetDraftCourseQuery, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    public GetCourseDraftHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<string>> Handle(GetDraftCourseQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var instructorId = _identityService.GetUserId();
            var draft = await _unitOfWork.Repository<CourseDraft>()
                .FirstOrDefaultAsync(d => d.CourseId == request.CourseId && d.InstructorId == instructorId);

            if (draft == null)
            {
                return Result<string>.Failure("Course draft not found or you don't have permission.");
            }

            return Result<string>.Success(draft.ContentJson ?? string.Empty);
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"An error occurred while retrieving the course draft: {ex.Message}");
        }
    }
}
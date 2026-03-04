using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.Features.Courses.Commands.CreateCourse;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

public class CreateCourseHandler : IRequestHandler<CreateCourseCommand, Result<CreateCourseCommandResult>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public CreateCourseHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }
    public async Task<Result<CreateCourseCommandResult>> Handle(CreateCourseCommand request, CancellationToken cancellationToken)
    {
        await _unitOfWork.BeginTransactionAsync();
        try
        {
            var course = new Course
            {
                InstructorId = _identityService.GetUserId(),
                Title = "No name",
                Status = CourseStatus.Draft
            };
            _unitOfWork.Repository<Course>().Add(course);
            await _unitOfWork.SaveChangesAsync();

            var draft = new CourseDraft
            {
                CourseId = course.Id,
                InstructorId = _identityService.GetUserId(),
                ContentJson = "{}"
            };
            _unitOfWork.Repository<CourseDraft>().Add(draft);
            await _unitOfWork.SaveChangesAsync();

            await _unitOfWork.CommitAsync();
            return Result<CreateCourseCommandResult>.Success(new CreateCourseCommandResult { CourseId = course.Id, DraftId = draft.Id });
        }
        catch (Exception)
        {
            await _unitOfWork.RollbackAsync();
            return Result<CreateCourseCommandResult>.Failure("An error occurred while creating the course.");
        }
    }
}
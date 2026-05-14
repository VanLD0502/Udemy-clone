using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateCourseIntendedLearners;

public class UpdateCourseIntendedLearnersHandler : IRequestHandler<UpdateCourseIntendedLearnersCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public UpdateCourseIntendedLearnersHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<string>> Handle(UpdateCourseIntendedLearnersCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == request.CourseId);
            if (course == null)
            {
                return Result<string>.Failure("Course not found.");
            }

            if (course.IsUnderActiveMaintenance())
            {
                return Result<string>.Failure("Khóa học đang bảo trì, không thể cập nhật mục tiêu học tập.");
            }

            if (course.InstructorId != _identityService.GetUserId())
            {
                return Result<string>.Failure("You are not authorized to update this course.", StatusCode.Unauthorized);
            }

            // Cleanup potential empty strings
            var whatYouWillLearn = request.Dto.WhatYouWillLearn.Where(x => !string.IsNullOrWhiteSpace(x)).ToList();
            var requirements = request.Dto.Requirements.Where(x => !string.IsNullOrWhiteSpace(x)).ToList();
            var whoIsCourseFor = request.Dto.WhoIsCourseFor.Where(x => !string.IsNullOrWhiteSpace(x)).ToList();

            // Serialize lists into JSON arrays to store as string
            course.WhatYouWillLearn = JsonSerializer.Serialize(whatYouWillLearn);
            course.Requirements = JsonSerializer.Serialize(requirements);
            course.WhoIsCourseFor = JsonSerializer.Serialize(whoIsCourseFor);

            await _unitOfWork.SaveChangesAsync();
            return Result<string>.Success("Course intended learners updated successfully.");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error updating intended learners: {ex.Message}");
            return Result<string>.Failure("An error occurred while updating course intended learners.");
        }
    }
}


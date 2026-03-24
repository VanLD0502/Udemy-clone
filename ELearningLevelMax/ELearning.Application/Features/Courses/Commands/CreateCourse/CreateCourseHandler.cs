using System.Text.Json;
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
    }
}
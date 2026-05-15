using ELearning.Application.Common;
using ELearning.Application.Features.Instructors.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Instructors.Queries.GetCoursePerformance
{
    public record GetCoursePerformanceQuery : IRequest<Result<List<CoursePerformanceDto>>>;

    public class GetCoursePerformanceHandler : IRequestHandler<GetCoursePerformanceQuery, Result<List<CoursePerformanceDto>>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IIdentityService _identityService;

        public GetCoursePerformanceHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
        {
            _unitOfWork = unitOfWork;
            _identityService = identityService;
        }

        public async Task<Result<List<CoursePerformanceDto>>> Handle(GetCoursePerformanceQuery request, CancellationToken cancellationToken)
        {
            var userId = _identityService.GetUserId();
            if (userId <= 0) 
                return Result<List<CoursePerformanceDto>>.Failure("User not found");

            var courses = await _unitOfWork.Repository<Course>()
                .GetAllAsync(c => c.InstructorId == userId);

            var result = new List<CoursePerformanceDto>();

            foreach (var course in courses)
            {
                var studentCount = await _unitOfWork.Repository<Enrollment>()
                    .CountAsync(e => e.CourseId == course.Id);

                var revenue = await _unitOfWork.Repository<OrderItem>()
                    .SumAsync(oi => oi.CourseId == course.Id, oi => oi.InstructorEarning);

                result.Add(new CoursePerformanceDto
                {
                    Id = course.Id,
                    Title = course.Title ?? "Untitled",
                    StudentCount = studentCount,
                    TotalRevenue = revenue,
                    Rating = course.Rating ?? 0,
                    Status = course.Status.ToString(),
                    Slug = course.Slug ?? "",
                    ThumbnailKey = course.ThumbnailKey ?? ""
                });
            }

            return Result<List<CoursePerformanceDto>>.Success(result);
        }
    }
}

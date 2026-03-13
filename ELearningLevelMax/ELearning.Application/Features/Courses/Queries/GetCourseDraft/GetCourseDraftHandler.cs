using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.Common.Helper;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MapsterMapper;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetCourseDraft;

public class GetCourseDraftHandler : IRequestHandler<GetDraftCourseQuery, Result<object>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IMapper _mapper;

    private static readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true // Quan trọng để đọc được JSON dù hoa hay thường
    };
    public GetCourseDraftHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _mapper = mapper;
    }

    public async Task<Result<object>> Handle(GetDraftCourseQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var instructorId = _identityService.GetUserId();

            var course = await _unitOfWork.Repository<Course>()
                .FirstOrDefaultAsync(c => c.Id == request.CourseId && c.InstructorId == instructorId);

            if (course == null)
            {
                return Result<object>.Failure("Course not found or you do not have permission to access it.");
            }



        }
        catch (Exception ex)
        {
            return Result<object>.Failure($"Error: {ex.Message}");
        }
    }
}
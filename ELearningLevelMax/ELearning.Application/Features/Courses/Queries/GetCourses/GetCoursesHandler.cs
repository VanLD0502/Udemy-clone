
using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.IdentityModel.Tokens;
using MapsterMapper;

namespace ELearning.Application.Features.Courses.Queries.GetCourses;


public class CourseBasicView
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;

    public bool IsPublished { get; set; }

    public string? Thumbnail { get; set; }

    public long? StudentCount { get; set; } = 1000;
    public double? Rating { get; set; } = 4.3;
    public double? Progress { get; set; } = 0.5;
}
public record GetCoursesQuery(int page, int pageSize) : IRequest<Result<List<CourseBasicView>>>;

public class GetCoursesHandler : IRequestHandler<GetCoursesQuery, Result<List<CourseBasicView>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public GetCoursesHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }
    public async Task<Result<List<CourseBasicView>>> Handle(GetCoursesQuery request, CancellationToken cancellationToken)
    {
        var courses = await _unitOfWork.Repository<Course>().GetPageAsync(request.page, request.pageSize, orderBy: q => q.OrderByDescending(c => c.CreatedAt), cancellationToken: cancellationToken);

        //Map to DTO using master mapping
        var courseDtos = _mapper.Map<List<CourseBasicView>>(courses);

        return Result<List<CourseBasicView>>.Success(courseDtos);
    }
}
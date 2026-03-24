
using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.IdentityModel.Tokens;
using MapsterMapper;

namespace ELearning.Application.Features.Courses.Queries.GetCourseList;



public record GetCourseListQuery(int page, int pageSize) : IRequest<Result<List<Course>>>;

public class GetCourseListHandler : IRequestHandler<GetCourseListQuery, Result<List<Course>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public GetCourseListHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }
    public async Task<Result<List<Course>>> Handle(GetCourseListQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var courses = await _unitOfWork.Repository<Course>().GetPageAsync(
                pageNumber: request.page,
                pageSize: request.pageSize
            );

            return Result<List<Course>>.Success(courses);
        }
        catch (Exception ex)
        {
            return Result<List<Course>>.Failure($"An error occurred while fetching the courses: {ex.Message}");
        }
    }
}
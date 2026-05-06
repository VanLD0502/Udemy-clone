

using ELearning.Application.Common;

using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;
namespace ELearning.Application.Features.Lectures.Commands.AddNewLecture;

public record AddNewLectureCommand(long CourseId, string Title) : IRequest<Result<Lecture>>;

public class AddNewLectureHandler : IRequestHandler<AddNewLectureCommand, Result<Lecture>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public AddNewLectureHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<Result<Lecture>> Handle(AddNewLectureCommand request, CancellationToken cancellationToken)
    {
        await _unitOfWork.BeginTransactionAsync();
        try
        {
            var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
            if (course == null) return Result<Lecture>.Failure("Course not found");
            if (course.IsCurriculumSealed()) return Result<Lecture>.Failure("Giáo trình đã bị phong ấn, không thể thêm bài giảng mới.");

            var lecture = new Lecture
            {
                CourseId = request.CourseId,
                Title = request.Title,
            };

            _unitOfWork.Repository<Lecture>().Add(lecture);
            await _unitOfWork.SaveChangesAsync();
            var curriculumIndex = new CurriculumIndex
            {
                CourseId = request.CourseId,
                Class = "lecture",
                TargetId = lecture.Id,
                Order = 0
            };
            _unitOfWork.Repository<CurriculumIndex>().Add(curriculumIndex);
            await _unitOfWork.SaveChangesAsync();
            await _unitOfWork.CommitAsync();

            return Result<Lecture>.Success(lecture);

        }
        catch (Exception ex)
        {
            await _unitOfWork.RollbackAsync();
            return Result<Lecture>.Failure($"An error occurred while adding the lecture: {ex.Message}");
        }
    }
}


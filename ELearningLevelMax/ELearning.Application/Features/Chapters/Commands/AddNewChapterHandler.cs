

using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Chapters.Commands;

public record AddNewChapterCommand(long CourseId, string Title) : IRequest<Result<Chapter>>;

public class AddNewChapterHandler : IRequestHandler<AddNewChapterCommand, Result<Chapter>>
{
    private readonly IUnitOfWork _unitOfWork;

    public AddNewChapterHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Chapter>> Handle(AddNewChapterCommand request, CancellationToken cancellationToken)
    {
        await _unitOfWork.BeginTransactionAsync();
        try
        {
            var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
            if (course == null) return Result<Chapter>.Failure("Course not found");
            if (course.IsCurriculumSealed()) return Result<Chapter>.Failure("Giáo trình đã bị phong ấn, không thể thêm chương mới.");

            var chapter = new Chapter
            {
                Title = request.Title,
                Description = string.Empty,
                CourseId = request.CourseId
            };

            _unitOfWork.Repository<Chapter>().Add(chapter);
            await _unitOfWork.SaveChangesAsync();
            var curriculumIndex = new CurriculumIndex
            {
                CourseId = request.CourseId,
                Class = "chapter",
                TargetId = chapter.Id,
                Order = 0
            };

            _unitOfWork.Repository<CurriculumIndex>().Add(curriculumIndex);
            await _unitOfWork.SaveChangesAsync();
            await _unitOfWork.CommitAsync();

            return Result<Chapter>.Success(chapter);

        }
        catch (Exception ex)
        {
            await _unitOfWork.RollbackAsync();
            return Result<Chapter>.Failure($"An error occurred while adding the chapter: {ex.Message}");
        }
    }
}

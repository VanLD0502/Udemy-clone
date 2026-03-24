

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
        try
        {
            var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
            if (course == null) return Result<Chapter>.Failure("Course not found");

            var chapter = new Chapter
            {
                Title = request.Title,
                Description = string.Empty,
            };

            _unitOfWork.Repository<Chapter>().Add(chapter);
            await _unitOfWork.SaveChangesAsync();

            return Result<Chapter>.Success(chapter);

        }
        catch (Exception ex)
        {
            return Result<Chapter>.Failure($"An error occurred while adding the chapter: {ex.Message}");
        }
    }
}
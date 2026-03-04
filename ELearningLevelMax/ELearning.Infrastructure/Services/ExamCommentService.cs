using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using Mapster;
namespace ELearning.Services;

public class ExamCommentService : IExamCommentService
{
    private readonly IUnitOfWork _unitOfWork; // Nên để private

    public ExamCommentService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public Task<Result<string>> AddCommentAsync(Guid examId, string userId, string content)
    {
        throw new NotImplementedException();
    }

    public async Task<Result<ExamCommentDto>> AddExamCommentAsync(CreateExamCommentDto examCommentDto)
    {
        // var examExists = await _unitOfWork.Repository<Exam>().AnyAsync(e => e.Id == examCommentDto.ExamId);
        // if (!examExists) return ServiceResult<ExamCommentDto>.Failure("Exam not found.");

        // var user = await _unitOfWork.Repository<User>().FirstOrDefaultAsync(u => u.Id == examCommentDto.UserId);
        // if (user == null) return ServiceResult<ExamCommentDto>.Failure("User not found.");

        // var examComment = new ExamComment
        // {
        //     ExamId = examCommentDto.ExamId,
        //     UserId = user.Id,
        //     Content = examCommentDto.Content,
        //     CreatedAt = DateTime.UtcNow,
        //     Stars = examCommentDto.Stars
        // };

        // _unitOfWork.Repository<ExamComment>().Add(examComment);
        // await _unitOfWork.SaveChangesAsync();

        // var resultDto = new ExamCommentDto
        // {
        //     Content = examComment.Content,
        //     CreatedAt = examComment.CreatedAt,
        //     DisplayName = $"{user.FirstName} {user.LastName}",
        //     AvatarUrl = user.AvatarUrl,
        //     Stars = examCommentDto.Stars
        // };
        // return ServiceResult<ExamCommentDto>.Success(resultDto);
        return Result<ExamCommentDto>.Success(examCommentDto.Adapt<ExamCommentDto>());
    }

    public async Task<Result<List<ExamCommentDto>>> GetExamCommentsAsync(Guid examId, PaginationQuery query)
    {
        // var commentQuery = _unitOfWork.Repository<ExamComment>()
        //     .AsNoTracking()
        //     .Where(c => c.ExamId == examId);

        // if (int.TryParse(query.Filter, out var starValue) && starValue is > 0 and <= 5)
        // {
        //     Console.WriteLine("Filtering comments with " + starValue + " stars.");
        //     commentQuery = commentQuery.Where(c => c.Stars == starValue);
        // }
        // var comments = await commentQuery
        //     .OrderByDescending(c => c.CreatedAt)
        //     .ProjectToType<ExamCommentDto>()
        //     .Skip((query.Page - 1) * query.PageSize)
        //     .Take(query.PageSize)
        //     .ToListAsync();

        // return ServiceResult<List<ExamCommentDto>>.Success(comments);
        return Result<List<ExamCommentDto>>.Success(new List<ExamCommentDto>());
    }
}
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
using System.Text.Json;

namespace ELearning.Application.Features.Quiz;

// --- DTOs & Commands ---

public record QuizQuestionRequest(
    string Content, 
    QuestionType Type, 
    List<string> Options, 
    List<int> CorrectIndices, 
    string Explanation = "");

public record CreateQuizCommand(
    long CourseId, 
    string Title, 
    string Description, 
    List<QuizQuestionRequest> Questions) : IRequest<Result<long>>;

public record UpdateQuizCommand(
    long QuizId, 
    string Title, 
    string Description, 
    List<QuizQuestionRequest>? Questions) : IRequest<Result<bool>>;

public record SubmitQuizCommand(long QuizId, List<List<int>> UserAnswers) : IRequest<Result<QuizAttemptResultDto>>;

public record GetQuizQuery(long QuizId) : IRequest<Result<QuizDto>>;

public record QuizDto(
    long Id, 
    string Title, 
    string Description, 
    List<QuestionDto> Questions);

public record QuestionDto(
    string Content, 
    QuestionType Type, 
    List<string> Options, 
    string Explanation);

public record QuizAttemptResultDto(double Score, int TotalQuestions, DateTime CompletedAt);

// --- Handlers ---

public class QuizHandlers : 
    IRequestHandler<CreateQuizCommand, Result<long>>,
    IRequestHandler<UpdateQuizCommand, Result<bool>>,
    IRequestHandler<SubmitQuizCommand, Result<QuizAttemptResultDto>>,
    IRequestHandler<GetQuizQuery, Result<QuizDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public QuizHandlers(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    // 1. Tạo Quiz (Giảng viên)
    public async Task<Result<long>> Handle(CreateQuizCommand request, CancellationToken cancellationToken)
    {
        var quiz = new ELearning.Domain.Entities.Quiz
        {
            CourseId = request.CourseId,
            Title = request.Title,
            Description = request.Description,
            IsActive = true
        };

        foreach (var qReq in request.Questions)
        {
            quiz.Questions.Add(new QuizQuestion
            {
                Content = qReq.Content,
                Type = qReq.Type,
                OptionsJson = JsonSerializer.Serialize(qReq.Options),
                CorrectIndicesJson = JsonSerializer.Serialize(qReq.CorrectIndices),
                Explanation = qReq.Explanation
            });
        }

        _unitOfWork.Repository<ELearning.Domain.Entities.Quiz>().Add(quiz);
        await _unitOfWork.SaveChangesAsync();

        return Result<long>.Success(quiz.Id);
    }

    // 1.5 Cập nhật Quiz (Giảng viên)
    public async Task<Result<bool>> Handle(UpdateQuizCommand request, CancellationToken cancellationToken)
    {
        var quiz = await _unitOfWork.Repository<ELearning.Domain.Entities.Quiz>()
            .GetByIdAsync(request.QuizId, includes: [q => q.Questions]);

        if (quiz == null) return Result<bool>.Failure("Quiz không tồn tại.");

        quiz.Title = request.Title;
        quiz.Description = request.Description;

        if (request.Questions != null)
        {
            quiz.Questions.Clear();
            foreach (var qReq in request.Questions)
            {
                quiz.Questions.Add(new QuizQuestion
                {
                    QuizId = quiz.Id,
                    Content = qReq.Content,
                    Type = qReq.Type,
                    OptionsJson = JsonSerializer.Serialize(qReq.Options),
                    CorrectIndicesJson = JsonSerializer.Serialize(qReq.CorrectIndices),
                    Explanation = qReq.Explanation
                });
            }
        }

        _unitOfWork.Repository<ELearning.Domain.Entities.Quiz>().Update(quiz);
        await _unitOfWork.SaveChangesAsync();

        return Result<bool>.Success(true);
    }

    // 2. Nộp bài (Học viên)
    public async Task<Result<QuizAttemptResultDto>> Handle(SubmitQuizCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();
        var quiz = await _unitOfWork.Repository<ELearning.Domain.Entities.Quiz>()
            .FirstOrDefaultAsync(q => q.Id == request.QuizId, null, q => q.Questions);

        if (quiz == null) return Result<QuizAttemptResultDto>.Failure("Quiz không tồn tại");

        int correctCount = 0;

        for (int i = 0; i < quiz.Questions.Count; i++)
        {
            var question = quiz.Questions[i];
            
            if (i < request.UserAnswers.Count)
            {
                var userSelected = request.UserAnswers[i];
                var correctIndices = JsonSerializer.Deserialize<List<int>>(question.CorrectIndicesJson) ?? new();
                
                if (userSelected.Count == correctIndices.Count && userSelected.All(correctIndices.Contains))
                {
                    correctCount++;
                }
            }
        }

        var attempt = new QuizAttempt
        {
            QuizId = quiz.Id,
            UserId = userId,
            Score = correctCount,
            Passed = true,
            StartedAt = DateTime.UtcNow,
            CompletedAt = DateTime.UtcNow,
            AnswersJson = JsonSerializer.Serialize(request.UserAnswers),
            Status = QuizAttemptStatus.Completed
        };

        _unitOfWork.Repository<QuizAttempt>().Add(attempt);
        await _unitOfWork.SaveChangesAsync();

        return Result<QuizAttemptResultDto>.Success(new QuizAttemptResultDto(correctCount, quiz.Questions.Count, attempt.CompletedAt.Value));
    }

    // 3. Lấy nội dung Quiz (Học viên)
    public async Task<Result<QuizDto>> Handle(GetQuizQuery request, CancellationToken cancellationToken)
    {
        var quiz = await _unitOfWork.Repository<ELearning.Domain.Entities.Quiz>()
            .FirstOrDefaultAsync(q => q.Id == request.QuizId, null, q => q.Questions);

        if (quiz == null) return Result<QuizDto>.Failure("Quiz không tồn tại");

        var dto = new QuizDto(
            quiz.Id,
            quiz.Title,
            quiz.Description,
            quiz.Questions.Select(q => new QuestionDto(
                q.Content,
                q.Type,
                JsonSerializer.Deserialize<List<string>>(q.OptionsJson) ?? new(),
                q.Explanation
            )).ToList()
        );

        return Result<QuizDto>.Success(dto);
    }
}


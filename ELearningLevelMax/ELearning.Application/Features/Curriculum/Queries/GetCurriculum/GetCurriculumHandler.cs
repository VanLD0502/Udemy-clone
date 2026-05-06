using ELearning.Application.Features.Lectures.DTOs;


using System.Collections;
using System.Linq.Expressions;
using System.Security.Cryptography.X509Certificates;
using System.Text.Json;
using ELearning.Application.Common;

namespace ELearning.Application.Features.Curriculum.Queries.GetCurriculum;


using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;



public record GetCurriculumQuery(long CourseId) : IRequest<Result<List<object>>>;

public class GetCurriculumHandler : IRequestHandler<GetCurriculumQuery, Result<List<object>>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetCurriculumHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<List<object>>> Handle(GetCurriculumQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var filteredItems = await _unitOfWork.Repository<CurriculumIndex>()
                .GetAllAsync(x => x.CourseId == request.CourseId, 
                             orderBy: q => q.OrderBy(x => x.Order == 0 ? int.MaxValue : x.Order));

            Console.WriteLine($"Filtered Items Count: {filteredItems.Count} for CourseId: {request.CourseId}");

            var lectureIds = filteredItems.Where(i => i.Class == "lecture").Select(i => i.TargetId).ToList();
            var quizIds = filteredItems.Where(i => i.Class == "quiz").Select(i => i.TargetId).ToList();
            var chapterIds = filteredItems.Where(i => i.Class == "chapter").Select(i => i.TargetId).ToList();

            // --- AUTO-INDEXING LOGIC ---
            // 1. Lấy tất cả Id thực tế từ DB
            var allLectures = await _unitOfWork.Repository<Lecture>().GetAllAsync(l => l.CourseId == request.CourseId);
            var allQuizzes = await _unitOfWork.Repository<Quiz>().GetAllAsync(q => q.CourseId == request.CourseId);
            var allChapters = await _unitOfWork.Repository<Chapter>().GetAllAsync(c => c.CourseId == request.CourseId);

            var missingLectures = allLectures.Where(l => !lectureIds.Contains(l.Id)).ToList();
            var missingQuizzes = allQuizzes.Where(q => !quizIds.Contains(q.Id)).ToList();
            var missingChapters = allChapters.Where(c => !chapterIds.Contains(c.Id)).ToList();

            if (missingLectures.Any() || missingQuizzes.Any() || missingChapters.Any())
            {
                int nextOrder = filteredItems.Any() ? filteredItems.Max(x => x.Order) + 1 : 1;

                foreach (var c in missingChapters)
                {
                    var idx = new CurriculumIndex { CourseId = request.CourseId, Class = "chapter", TargetId = c.Id, Order = nextOrder++ };
                    _unitOfWork.Repository<CurriculumIndex>().Add(idx);
                    filteredItems.Add(idx);
                }
                foreach (var l in missingLectures)
                {
                    var idx = new CurriculumIndex { CourseId = request.CourseId, Class = "lecture", TargetId = l.Id, Order = nextOrder++ };
                    _unitOfWork.Repository<CurriculumIndex>().Add(idx);
                    filteredItems.Add(idx);
                }
                foreach (var q in missingQuizzes)
                {
                    var idx = new CurriculumIndex { CourseId = request.CourseId, Class = "quiz", TargetId = q.Id, Order = nextOrder++ };
                    _unitOfWork.Repository<CurriculumIndex>().Add(idx);
                    filteredItems.Add(idx);
                }

                await _unitOfWork.SaveChangesAsync();
                
                // Cập nhật lại list Ids để fetch data bên dưới
                lectureIds = filteredItems.Where(i => i.Class == "lecture").Select(i => i.TargetId).ToList();
                quizIds = filteredItems.Where(i => i.Class == "quiz").Select(i => i.TargetId).ToList();
                chapterIds = filteredItems.Where(i => i.Class == "chapter").Select(i => i.TargetId).ToList();
            }
            // --- END AUTO-INDEXING ---

            var lectureViews = (await _unitOfWork.Repository<Lecture>().
                GetAllAsync(l => lectureIds.Contains(l.Id), includes: [l => l.Assets]))
                .Select(l => new LectureViewDto
                {
                    Id = l.Id,
                    CourseId = l.CourseId,
                    Title = l.Title,
                    Description = l.Description,
                    IsPreview = l.IsPreview,
                    IsDownloadable = l.IsDownloadable,
                    Duration = l.Duration,
                    Resources = l.Assets.Where(a => a.LectureId == l.Id && a.AssetType != AssetType.Video).ToList(),
                    Asset = l.Assets.FirstOrDefault(a => a.LectureId == l.Id && a.AssetType == AssetType.Video) ?? null
                })
                .ToDictionary(l => l.Id);

            var quizzes = (await _unitOfWork.Repository<Quiz>().GetAllAsync(q => quizIds.Contains(q.Id)))
                .ToDictionary(q => q.Id);

            var chapters = (await _unitOfWork.Repository<Chapter>().GetAllAsync(
                c => chapterIds.Contains(c.Id)
            )).ToDictionary(c => c.Id);

            int lectureCount = 0;
            int quizCount = 0;
            int chapterCount = 0;

            var result = new List<object>();

            foreach (var item in filteredItems.OrderBy(x => x.Order == 0 ? int.MaxValue : x.Order))
            {
                object? content = item.Class.ToLower() switch
                {
                    "chapter" => chapters.GetValueOrDefault(item.TargetId),
                    "lecture" => lectureViews.GetValueOrDefault(item.TargetId),
                    "quiz" => quizzes.GetValueOrDefault(item.TargetId),
                    _ => null
                };

                var flatItem = new Dictionary<string, object?>();

                flatItem["class"] = item.Class.ToLower();

                // Logic ObjectIndex
                flatItem["objectIndex"] = item.Class.ToLower() switch
                {
                    "chapter" => ++chapterCount,
                    "lecture" => ++lectureCount,
                    "quiz" => ++quizCount,
                    _ => 0
                };


                if (content != null)
                {
                    var properties = content.GetType().GetProperties();
                    foreach (var prop in properties)
                    {
                        var value = prop.GetValue(content);

                        var camelKey = JsonNamingPolicy.CamelCase.ConvertName(prop.Name);

                        flatItem[camelKey] = value;
                    }
                }

                result.Add(flatItem);
            }

            return Result<List<object>>.Success(result);
        }
        catch (Exception ex)
        {
            return Result<List<object>>.Failure($"Error: {ex.Message}");
        }
    }
}






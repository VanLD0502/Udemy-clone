using ELearning.Application.Features.Curriculum.DTOs;


using ELearning.Application.Common;

namespace ELearning.Application.Features.Curriculum.Commands.UpdateCurriculum;

using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;


public record UpdateCurriculumCommand(long CourseId, List<CurriculumItemRequest> CurriculumItems) : IRequest<Result<bool>>;

public class UpdateCurriculumHandler : IRequestHandler<UpdateCurriculumCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;

    public UpdateCurriculumHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<bool>> Handle(UpdateCurriculumCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
            if (course == null) return Result<bool>.Failure("Course not found");
            if (course.IsCurriculumSealed()) return Result<bool>.Failure("Giáo trình đã bị phong ấn, không thể thay đổi cấu trúc bài học.");

            var validItems = await _unitOfWork.CurriculumRepository.GetValidContentKeysAsync(request.CourseId);
            var curriculumIndexes = await _unitOfWork.Repository<CurriculumIndex>()
                .GetAllAsync(CI => CI.CourseId == request.CourseId);

            if (request.CurriculumItems.Count != validItems.Count)
            {
                Console.WriteLine($"[ERROR] Mismatch in curriculum item count for CourseId {request.CourseId}. Received: {request.CurriculumItems.Count}, Valid from DB: {validItems.Count}");
                Console.WriteLine($"[DEBUG] Valid items from DB: {string.Join(", ", validItems)}");
                Console.WriteLine($"[DEBUG] Received items from FE: {string.Join(", ", request.CurriculumItems.Select(x => $"{x.Class.ToLower()}-{x.Id}"))}");
                
                return Result<bool>.Failure($"Số lượng mục curriculum không khớp với số lượng mục hiện có! (FE: {request.CurriculumItems.Count}, BE: {validItems.Count})");
            }

            var indexDict = curriculumIndexes.ToDictionary(x => $"{x.Class.ToLower()}-{x.TargetId}", x => x);

            for (int i = 0; i < request.CurriculumItems.Count; i++)
            {
                var item = request.CurriculumItems[i];
                var key = $"{item.Class.ToLower()}-{item.Id}";

                if (!validItems.Contains(key))
                    return Result<bool>.Failure($"ID {key} không thuộc khóa học này!");

                if (indexDict.TryGetValue(key, out var existingIndex))
                {
                    existingIndex.Order = i + 1;
                    _unitOfWork.Repository<CurriculumIndex>().Update(existingIndex);
                }
                else
                {
                    _unitOfWork.Repository<CurriculumIndex>().Add(new CurriculumIndex
                    {
                        CourseId = request.CourseId,
                        Class = item.Class.ToLower(),
                        TargetId = item.Id,
                        Order = i + 1
                    });
                }
            }

            await _unitOfWork.SaveChangesAsync();
            return Result<bool>.Success(true);
        }
        catch (Exception ex)
        {
            return Result<bool>.Failure($"Lỗi Dapper/EF: {ex.Message}");
        }
    }
}






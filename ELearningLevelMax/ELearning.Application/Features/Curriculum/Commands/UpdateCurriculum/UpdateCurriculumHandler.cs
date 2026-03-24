

using ELearning.Application.Common;
using ELearning.Application.DTOs.Curriculum;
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
            var validItems = await _unitOfWork.CurriculumRepository.GetValidContentKeysAsync(request.CourseId);
            var curriculumIndexes = await _unitOfWork.Repository<CurriculumIndex>()
                .GetAllAsync(CI => CI.CourseId == request.CourseId);

            if (request.CurriculumItems.Count != validItems.Count)
            {
                Console.WriteLine($"Mismatch in curriculum item count. Received: {request.CurriculumItems.Count}, Valid: {validItems.Count}");
                return Result<bool>.Failure("Số lượng mục curriculum không khớp với số lượng mục hiện có!");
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
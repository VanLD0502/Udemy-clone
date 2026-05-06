

using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Lectures.Commands.AssignResoureForLecture;

public record AssignResourceForLectureCommand(long LectureId, long AssetId) : IRequest<Result<string>>;


public class AssignResourceForLectureHandler : IRequestHandler<AssignResourceForLectureCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    public AssignResourceForLectureHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<string>> Handle(AssignResourceForLectureCommand request, CancellationToken cancellationToken)
    {
        var lecture = await _unitOfWork.Repository<Lecture>().GetByIdAsync(request.LectureId);
        if (lecture == null)
        {
            return Result<string>.Failure("Lecture not found.");
        }

        var asset = await _unitOfWork.Repository<Asset>().GetByIdAsync(request.AssetId);
        if (asset == null)
        {
            return Result<string>.Failure("Asset not found.");
        }

        asset.LectureId = lecture.Id;
        _unitOfWork.Repository<Asset>().Update(asset);
        await _unitOfWork.SaveChangesAsync();

        return Result<string>.Success("Resource assigned to lecture successfully.");
    }
}



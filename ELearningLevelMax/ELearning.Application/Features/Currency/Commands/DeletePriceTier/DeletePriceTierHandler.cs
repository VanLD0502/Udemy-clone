using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using ELearning.Models.Entities.Courses;
using MediatR;

namespace ELearning.Application.Features.Currencies.Commands.DeletePriceTier;

public record DeletePriceTierCommand(int Id) : IRequest<Result<string>>;

public class DeletePriceTierHandler : IRequestHandler<DeletePriceTierCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    public DeletePriceTierHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<string>> Handle(DeletePriceTierCommand request, CancellationToken cancellationToken)
    {
        var priceTier = await _unitOfWork.Repository<PriceTier>().GetByIdAsync(request.Id);
        if (priceTier == null)
            return Result<string>.Failure("Price tier not found");
        _unitOfWork.Repository<PriceTier>().Remove(priceTier);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<string>.Success("Price tier deleted successfully");
    }
}
using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using ELearning.Models.Entities.Courses;
using MediatR;

namespace ELearning.Application.Features.Currencies.Commands.UpdatePriceTier;

public record UpdatePriceTierCommand(int Id, decimal Price) : IRequest<Result<string>>;


public class UpdatePriceTierHandler : IRequestHandler<UpdatePriceTierCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    public UpdatePriceTierHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<string>> Handle(UpdatePriceTierCommand request, CancellationToken cancellationToken)
    {
        var priceTier = await _unitOfWork.Repository<PriceTier>().GetByIdAsync(request.Id);
        if (priceTier == null)
        {
            return Result<string>.Failure("Price tier not found");
        }
        priceTier.Price = request.Price;
        _unitOfWork.Repository<PriceTier>().Update(priceTier);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<string>.Success("Price tier updated successfully");
    }
}
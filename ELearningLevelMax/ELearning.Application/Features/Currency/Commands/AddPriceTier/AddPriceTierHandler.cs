using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using ELearning.Models.Entities.Courses;
using MediatR;

namespace ELearning.Application.Features.Currencies.Commands.AddPriceTier;

public class AddPriceTierHandler : IRequestHandler<AddPriceTierCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;

    public AddPriceTierHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(AddPriceTierCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var priceTier = new PriceTier
            {
                Price = request.Price
            };

            _unitOfWork.Repository<PriceTier>().Add(priceTier);
            await _unitOfWork.SaveChangesAsync();

            return Result<string>.Success("Price tier added successfully.");
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"Failed to add price tier: {ex.Message}");
        }
    }
}
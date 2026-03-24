using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Models.Entities;
using ELearning.Models.Entities.Courses;
using MediatR;
using Microsoft.VisualBasic;
using System.Globalization;
namespace ELearning.Application.Features.Currencies.Commands.AddCurrency;

public class AddCurrencyHandler : IRequestHandler<AddCurrencyCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    public AddCurrencyHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<string>> Handle(AddCurrencyCommand request, CancellationToken cancellationToken)
    {
        try
        {
            string upperCode = request.Currency.ToUpper();
            var isValid = CultureInfo.GetCultures(CultureTypes.SpecificCultures)
            .Select(c => new RegionInfo(c.Name).ISOCurrencySymbol)
            .ToHashSet().Contains(upperCode); // Dùng HashSet để tìm kiếm nhanh hơn


            if (!isValid)
            {
                return Result<string>.Failure("Invalid currency code.");
            }

            var existingCurrency = await _unitOfWork.Repository<Models.Entities.Currency>()
                .FirstOrDefaultAsync(c => c.Code == upperCode);
            if (existingCurrency != null)
            {
                return Result<string>.Failure("Currency already exists.");
            }

            var currencyConfig = new Models.Entities.Currency
            {
                Code = request.Currency,
                ExchangeRate = request.ExchangeRate,
                RoundingType = request.RoundingType
            };

            _unitOfWork.Repository<Models.Entities.Currency>().Add(currencyConfig);
            await _unitOfWork.SaveChangesAsync();

            return Result<string>.Success("Currency added successfully.");
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"Failed to add currency: {ex.Message}");
        }
    }
}
using ELearning.Application.Features.Courses.DTOs;
using System.Security.Principal;
using System.Text.Json;
using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateCoursePricing;

public record UpdateCoursePricingCommand(CoursePricingDto dto, long CourseId) : IRequest<Result<string>>;


public class UpdateCoursePricingCommandHandler : IRequestHandler<UpdateCoursePricingCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    public UpdateCoursePricingCommandHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    private static readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    public async Task<Result<string>> Handle(UpdateCoursePricingCommand request, CancellationToken cancellationToken)
    {
        var instructorId = _identityService.GetUserId();

        var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == request.CourseId);
        if (course == null)
        {
            return Result<string>.Failure("Course not found.");
        }
        if (course.IsUnderActiveMaintenance())
        {
            return Result<string>.Failure("Khóa học đang bảo trì, không thể cập nhật giá lúc này.");
        }
        var priceTier = await _unitOfWork.Repository<PriceTier>().FirstOrDefaultAsync(p => p.Id == request.dto.PriceTierId);
        if (priceTier == null)
        {
            return Result<string>.Failure("Price tier not found.");
        }
        course.PriceTierId = request.dto.PriceTierId;

        if (priceTier.Price == 0)
        {
            course.IsPaid = false;
        }
        else
        {
            course.IsPaid = true;
        }

        _unitOfWork.Repository<Course>().Update(course);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<string>.Success("Course pricing updated successfully.");
    }
}




using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetCertificate;

public record GetCertificateQuery(long CourseId) : IRequest<Result<CertificateDto>>;

public class GetCertificateHandler : IRequestHandler<GetCertificateQuery, Result<CertificateDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetCertificateHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<CertificateDto>> Handle(GetCertificateQuery request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();

        var certificate = await _unitOfWork.Repository<Certificate>().FirstOrDefaultAsync(
            c => c.UserId == userId && c.CourseId == request.CourseId);

        if (certificate == null)
            return Result<CertificateDto>.Failure("Certificate not found or not yet issued.");

        var student = await _unitOfWork.Repository<AppUser>().GetByIdAsync(userId, cancellationToken);
        var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId, cancellationToken);

        var dto = new CertificateDto
        {
            CertificateNumber = certificate.CertificateNumber,
            IssuedAt = certificate.IssuedAt,
            StudentName = student?.FullName ?? "",
            CourseName = course?.Title ?? ""
        };

        return Result<CertificateDto>.Success(dto);
    }
}


using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetCertificateDownload;

public record GetCertificateDownloadQuery(string CertificateNumber) : IRequest<Result<string>>;

public class GetCertificateDownloadHandler : IRequestHandler<GetCertificateDownloadQuery, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IStorageService _storageService;
    private const string CertificateBucket = "certificates";

    public GetCertificateDownloadHandler(IUnitOfWork unitOfWork, IStorageService storageService)
    {
        _unitOfWork = unitOfWork;
        _storageService = storageService;
    }

    public async Task<Result<string>> Handle(GetCertificateDownloadQuery request, CancellationToken cancellationToken)
    {
        var certificate = await _unitOfWork.Repository<Certificate>().FirstOrDefaultAsync(
            c => c.CertificateNumber == request.CertificateNumber);

        if (certificate == null)
            return Result<string>.Failure("Certificate not found.");

        if (string.IsNullOrEmpty(certificate.PdfStorageKey))
            return Result<string>.Failure("Certificate PDF is not ready yet.");

        // Generate presigned URL valid for 30 minutes
        var url = await _storageService.GeneratePresignedDownloadUrlAsync(
            CertificateBucket, 
            certificate.PdfStorageKey, 
            30);

        return Result<string>.Success(url);
    }
}


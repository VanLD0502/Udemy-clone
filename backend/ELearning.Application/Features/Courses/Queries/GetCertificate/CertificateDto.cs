namespace ELearning.Application.Features.Courses.Queries.GetCertificate;

public class CertificateDto
{
    public string CertificateNumber { get; set; } = string.Empty;
    public DateTime IssuedAt { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public string CourseName { get; set; } = string.Empty;
}


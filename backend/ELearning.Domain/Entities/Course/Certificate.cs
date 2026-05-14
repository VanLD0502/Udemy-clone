using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Common;

namespace ELearning.Domain.Entities;

public class Certificate : BaseEntity
{
    public long UserId { get; set; }
    public long CourseId { get; set; }
    public long EnrollmentId { get; set; }

    /// <summary>
    /// Unique certificate number (GUID-based), used for public verification URL.
    /// </summary>
    public string CertificateNumber { get; set; } = null!;

    /// <summary>
    /// MinIO object key: "certificates/{CertificateNumber}.pdf"
    /// </summary>
    public string PdfStorageKey { get; set; } = string.Empty;

    public DateTime IssuedAt { get; set; }

    // Navigation
    [ForeignKey("UserId")]
    public virtual AppUser User { get; set; } = null!;

    [ForeignKey("CourseId")]
    public virtual Course Course { get; set; } = null!;

    [ForeignKey("EnrollmentId")]
    public virtual Enrollment Enrollment { get; set; } = null!;
}


namespace ELearning.Application.Interfaces;

public interface ICertificateGenerator
{
    /// <summary>
    /// Generates a professional certificate PDF.
    /// </summary>
    /// <returns>PDF file content as byte array.</returns>
    Task<byte[]> GenerateAsync(
        string studentName,
        string courseName,
        string instructorName,
        string certificateNumber,
        DateTime issuedAt,
        List<string> curriculumItems
    );
}


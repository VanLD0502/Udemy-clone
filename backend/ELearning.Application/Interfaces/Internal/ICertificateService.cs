namespace ELearning.Application.Interfaces;

public interface ICertificateService
{
    /// <summary>
    /// Checks eligibility and issues a certificate if conditions are met.
    /// Called from Hangfire background job.
    /// </summary>
    Task TryIssueCertificateAsync(long userId, long courseId);
}


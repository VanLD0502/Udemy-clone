namespace ELearning.Application.Interfaces;

public interface IEmailService
{
    Task SendOtpEmailAsync(string toEmail, string otpCode);
    Task SendEnrollmentEmailAsync(string toEmail, string userName, List<string> courseTitles);
}

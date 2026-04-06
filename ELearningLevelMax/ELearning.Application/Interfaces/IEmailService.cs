namespace ELearning.Application.Interfaces;

public interface IEmailService
{
    public Task SendOtpEmailAsync(string toEmail, string otpCode);
}
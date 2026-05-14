using ELearning.Application.Interfaces;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using Microsoft.Extensions.Configuration;
using ELearning.Application.Common.Settings;
using Microsoft.Extensions.Options;

namespace ELearning.Infrastructure.Services;

public class EmailService : IEmailService
{
    private readonly EmailSettings _emailSettings;
    private readonly IConfiguration _config;
    private readonly ICacheService _cacheService;

    public EmailService(IOptions<EmailSettings> emailSettings, IConfiguration config, ICacheService cacheService)
    {
        _emailSettings = emailSettings.Value;
        _config = config;
        _cacheService = cacheService;
    }

    public async Task SendOtpEmailAsync(string toEmail, string otpCode)
    {
        // 1. Tạo nội dung Email (Giữ nguyên giao diện đẹp của Vân)
        var message = new MimeMessage();
        var fromEmail = _emailSettings.DefaultSender;
        var fromName = _emailSettings.DisplayName ?? "EduFlow System";

        message.From.Add(new MailboxAddress(fromName, fromEmail));
        message.To.Add(new MailboxAddress("", toEmail));
        message.Subject = "[Hệ thống] Mã OTP xác nhận đăng ký";

        var bodyBuilder = new BodyBuilder
        {
            HtmlBody = $@"
                <div style='font-family: sans-serif; max-width: 500px; margin: auto; border: 1px solid #eee; padding: 20px;'>
                    <h2 style='color: #db7093; text-align: center;'>Xác thực tài khoản</h2>
                    <p>Chào bạn,</p>
                    <p>Mã xác nhận (OTP) của bạn là:</p>
                    <div style='background: #fff0f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #db7093;'>
                        {otpCode}
                    </div>
                    <p style='font-size: 12px; color: #888; margin-top: 20px;'>
                        Mã này có hiệu lực trong 5 phút. Vui lòng không chia sẻ cho bất kỳ ai.
                    </p>
                    <hr style='border: 0; border-top: 1px solid #eee;' />
                    <p style='font-size: 11px; text-align: center;'>Đội ngũ hỗ trợ hệ thống</p>
                </div>"
        };
        message.Body = bodyBuilder.ToMessageBody();

        // 2. Gửi mail bằng MailKit thuần (Tránh lỗi MissingMethodException)
        using var client = new SmtpClient();
        try
        {
            await client.ConnectAsync(_emailSettings.Server, 587, SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(fromEmail, _emailSettings.Password);
            await client.SendAsync(message);
        }
        finally
        {
            await client.DisconnectAsync(true);
        }

        // 3. Cache OTP (Để lại đây nếu bạn muốn Service này tự quản lý luôn)
        await _cacheService.SetAsync($"otp:{toEmail}", otpCode, TimeSpan.FromMinutes(5));
    }

    public async Task SendEnrollmentEmailAsync(string toEmail, string userName, List<string> courseTitles)
    {
        var message = new MimeMessage();
        var fromEmail = _emailSettings.DefaultSender;
        var fromName = _emailSettings.DisplayName ?? "EduFlow System";

        message.From.Add(new MailboxAddress(fromName, fromEmail));
        message.To.Add(new MailboxAddress("", toEmail));
        message.Subject = "[Hệ thống] Ghi danh khóa học thành công";

        var coursesListHtml = string.Join("", courseTitles.Select(t => $"<li style='margin-bottom: 5px;'>{t}</li>"));

        var bodyBuilder = new BodyBuilder
        {
            HtmlBody = $@"
                <div style='font-family: sans-serif; max-width: 500px; margin: auto; border: 1px solid #eee; padding: 20px;'>
                    <h2 style='color: #2ecc71; text-align: center;'>Ghi danh thành công!</h2>
                    <p>Chào <strong>{userName}</strong>,</p>
                    <p>Chúc mừng bạn đã ghi danh thành công vào các khóa học sau:</p>
                    <ul style='color: #2c3e50;'>
                        {coursesListHtml}
                    </ul>
                    <p>Bây giờ bạn đã có thể truy cập nội dung bài học và bắt đầu hành trình chinh phục kiến thức mới.</p>
                    <div style='text-align: center; margin-top: 30px;'>
                        <a href='{_config["ClientUrl"]}/my-courses' style='background-color: #2ecc71; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;'>Bắt đầu học ngay</a>
                    </div>
                    <hr style='border: 0; border-top: 1px solid #eee; margin-top: 30px;' />
                    <p style='font-size: 11px; text-align: center; color: #888;'>EduFlow - Nền tảng học trực tuyến hàng đầu</p>
                </div>"
        };
        message.Body = bodyBuilder.ToMessageBody();

        using var client = new SmtpClient();
        try
        {
            await client.ConnectAsync(_emailSettings.Server, 587, SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(fromEmail, _emailSettings.Password);
            await client.SendAsync(message);
        }
        finally
        {
            await client.DisconnectAsync(true);
        }
    }
}

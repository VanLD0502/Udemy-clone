using ELearning.Application.Interfaces;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using Microsoft.Extensions.Configuration;

namespace ELearning.Infrastructure.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;
    private readonly ICacheService _cacheService;

    public EmailService(IConfiguration config, ICacheService cacheService)
    {
        _config = config;
        _cacheService = cacheService;
    }

    public async Task SendOtpEmailAsync(string toEmail, string otpCode)
    {
        // 1. Tạo nội dung Email (Giữ nguyên giao diện đẹp của Vân)
        var message = new MimeMessage();
        var fromEmail = _config["EmailSettings:DefaultSender"];
        var fromName = _config["EmailSettings:DisplayName"] ?? "EduFlow System";

        message.From.Add(new MailboxAddress(fromName, fromEmail!));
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
            await client.ConnectAsync(_config["EmailSettings:Server"], 587, SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(fromEmail, _config["EmailSettings:Password"]); // 16 ký tự vàng
            await client.SendAsync(message);
        }
        finally
        {
            await client.DisconnectAsync(true);
        }

        // 3. Cache OTP (Để lại đây nếu bạn muốn Service này tự quản lý luôn)
        await _cacheService.SetAsync($"otp:{toEmail}", otpCode, TimeSpan.FromMinutes(5));
    }
}
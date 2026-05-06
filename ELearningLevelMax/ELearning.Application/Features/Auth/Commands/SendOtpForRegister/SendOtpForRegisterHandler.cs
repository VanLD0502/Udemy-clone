

using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.SendOtpForRegister;

public record SendOtpForRegisterCommand(string Email) : IRequest<Result<string>>;

public class SendOtpForRegisterHandler : IRequestHandler<SendOtpForRegisterCommand, Result<string>>
{
    private readonly IEmailService _emailService;
    private readonly IJobService _jobService;
    private readonly ICacheService _cacheService;
    public SendOtpForRegisterHandler(IEmailService emailService, IJobService jobService, ICacheService cacheService)
    {
        _emailService = emailService;
        _jobService = jobService;
        _cacheService = cacheService;
    }

    public Task<Result<string>> Handle(SendOtpForRegisterCommand request, CancellationToken cancellationToken)
    {
        try
        {
            string otp = new Random().Next(100000, 999999).ToString();
            _jobService.Enqueue(() => _emailService.SendOtpEmailAsync(request.Email, otp));

            return Task.FromResult(Result<string>.Success("OTP đã được gửi đến email của bạn"));
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error sending OTP: {ex.Message}");
            return Task.FromResult(Result<string>.Failure("Đã xảy ra lỗi khi gửi OTP", StatusCode.InternalServerError));
        }
    }
}


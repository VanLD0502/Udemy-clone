

using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.Register;

public class RegisterHandler : IRequestHandler<RegisterCommand, Result<string>>
{
    private readonly IAuthService _authService;
    private readonly ILocationService _locationService;
    private readonly ICacheService _cacheService;

    public RegisterHandler(IAuthService authService, ILocationService locationService, ICacheService cacheService)
    {
        _authService = authService;
        _locationService = locationService;
        _cacheService = cacheService;
    }

    public async Task<Result<string>> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        await Task.Delay(0);
        // Console.WriteLine($"from IP: {request.IpAddress}");
        var (countryCode, currencyCode) = _locationService.GetLocationByIp(request.IpAddress);
        // var otp = await _cacheService.GetAsync<string>($"otp:{request.Email}");

        // if (otp == null || otp != request.Otp)
        // {
        //     Console.WriteLine($"OTP validation failed for email: {request.Email}. Provided OTP: {request.Otp}, Expected OTP: {otp}");
        //     return Result<string>.Failure("OTP đã hết hạn hoặc không tồn tại", StatusCode.BadRequest);
        // }
        try
        {
            var result = await _authService.RegisterAsync(
                        email: request.Email,
                        fullName: request.FullName,
                        password: request.Password,
                        countryCode: countryCode,
                        currencyCode: currencyCode,
                        cancellationToken);

            if (result.Succeeded)
            {
                return Result<string>.Success("Đăng ký thành công");
            }

            string allErrors = string.Join(", ", result.Errors.Select(x => x.Description));
            return Result<string>.Failure(allErrors ?? "Đăng ký thất bại", StatusCode.BadRequest);
        }
        catch (Exception)
        {
            return Result<string>.Failure($"Đăng ký thất bại", StatusCode.InternalServerError);
        }

    }
}




using System.ComponentModel.DataAnnotations;



namespace ELearning.Application.Features.Auth.DTOs;

public class LoginRequest
{
    [MinLength(6, ErrorMessage = "Tên tài khoản ít nhất {1} kí tự")]
    public string Username { get; set; } = string.Empty;
    [MinLength(6, ErrorMessage = "Mật khẩu ít nhất {1} kí tự")]
    public string Password { get; set; } = string.Empty;
}

















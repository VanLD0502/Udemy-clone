using System.ComponentModel.DataAnnotations;





namespace ELearning.Application.Features.Auth.DTOs
{
    public class RegisterRequest
    {
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
        [MinLength(6, ErrorMessage = "Mật khẩu ít nhất {1} kí tự")]
        public string Password { get; set; } = string.Empty;
        [Required(ErrorMessage = "Họ và tên không được để trống")]
        public string FullName { get; set; } = string.Empty;
        [Required(ErrorMessage = "OTP không được để trống"), StringLength(6, ErrorMessage = "Otp phải có 6 kí tự", MinimumLength = 6)]
        public string Otp { get; set; } = string.Empty;
    }
}











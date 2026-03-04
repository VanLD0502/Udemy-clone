using System.ComponentModel.DataAnnotations;

namespace ELearning.Application.DTOs
{
    public class RegisterRequest
    {
        [MinLength(6, ErrorMessage = "Tên tài khoản ít nhất {1} kí tự")]
        public string Username { get; set; } = string.Empty;
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
        [MinLength(6, ErrorMessage = "Mật khẩu ít nhất {1} kí tự")]
        public string Password { get; set; } = string.Empty;
        [Required(ErrorMessage = "Tên không được để trống")]
        public string FirstName { get; set; } = string.Empty;
        [Required(ErrorMessage = "Họ không được để trống")]
        public string LastName { get; set; } = string.Empty;
    }
}
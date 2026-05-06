using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Auth.Commands.Register;

public sealed record RegisterCommand(
    string Email,
    string Password,
    string IpAddress,
    string FullName,
    string Otp
) : IRequest<Result<string>>;

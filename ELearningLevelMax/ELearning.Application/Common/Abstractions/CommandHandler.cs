using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using MediatR;

namespace ELearning.Application.Common.Abstractions;

/// <summary>
/// Lớp cơ sở cho tất cả Command Handlers.
/// Injects sẵn IUnitOfWork và IIdentityService.
/// </summary>
public abstract class CommandHandler<TCommand, TResponse> : IRequestHandler<TCommand, Result<TResponse>>
    where TCommand : IRequest<Result<TResponse>>
{
    protected readonly IUnitOfWork _unitOfWork;
    protected readonly IIdentityService _identityService;

    protected CommandHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public abstract Task<Result<TResponse>> Handle(TCommand request, CancellationToken cancellationToken);
}

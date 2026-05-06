using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using MapsterMapper;
using MediatR;

namespace ELearning.Application.Common.Abstractions;

/// <summary>
/// Lớp cơ sở cho tất cả Query Handlers.
/// Injects sẵn IQueryUnitOfWork, IIdentityService và IMapper.
/// </summary>
public abstract class QueryHandler<TQuery, TResponse> : IRequestHandler<TQuery, Result<TResponse>>
    where TQuery : IRequest<Result<TResponse>>
{
    protected readonly IQueryUnitOfWork _queryDb;
    protected readonly IIdentityService _identityService;
    protected readonly IMapper _mapper;

    protected QueryHandler(IQueryUnitOfWork queryDb, IIdentityService identityService, IMapper mapper)
    {
        _queryDb = queryDb;
        _identityService = identityService;
        _mapper = mapper;
    }

    public abstract Task<Result<TResponse>> Handle(TQuery request, CancellationToken cancellationToken);
}

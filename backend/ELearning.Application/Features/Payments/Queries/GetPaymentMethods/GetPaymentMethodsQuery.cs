using ELearning.Application.Common;
using ELearning.Application.Features.Payments.DTOs;
using MediatR;

namespace ELearning.Application.Features.Payments.Queries.GetPaymentMethods;

public record GetPaymentMethodsQuery(decimal Amount, string Currency) : IRequest<Result<List<PaymentMethodInfo>>>;

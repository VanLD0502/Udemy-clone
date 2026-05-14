using ELearning.Application.Common;
using ELearning.Application.Features.Instructors.DTOs;
using MediatR;

namespace ELearning.Application.Features.Instructors.Queries.GetPaymentMethods;

public record GetPaymentMethodsQuery() : IRequest<Result<List<InstructorPaymentMethodDto>>>;

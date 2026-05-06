using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;


using MediatR;
using Microsoft.AspNetCore.Http;

namespace ELearning.Application.Features.Courses.Commands.UpdateCourseBasicInfo;

public record UpdateCourseBasicInfoCommand(long CourseId, CourseBasicInfoRequest Dto) : IRequest<Result<string>>;






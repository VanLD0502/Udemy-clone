using ELearning.Application.Common;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using MediatR;
using Microsoft.AspNetCore.Http;

namespace ELearning.Application.Features.Courses.Commands.UpdateCourseBasicInfo;

public record UpdateCourseBasicInfoCommand(long CourseId, CourseBasicInfoRequest Dto) : IRequest<Result<string>>;

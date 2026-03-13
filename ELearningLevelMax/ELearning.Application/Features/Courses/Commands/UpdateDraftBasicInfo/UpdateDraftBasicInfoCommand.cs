using ELearning.Application.Common;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using MediatR;
using Microsoft.AspNetCore.Http;

namespace ELearning.Application.Features.Courses.Commands.UpdateDraftBasicInfo;

public record UpdateDraftBasicInfoCommand(Guid CourseId, CourseBasicInfoRequest dto) : IRequest<Result<UpdateCourseDraftStatusDto<string>>>;


using CloudinaryDotNet.Actions;
using ELearning.Application.Features.Categories.Queries.GetCategories;
using ELearning.Application.Features.Categories.Queries.GetExploreMetadata;
using ELearning.Application.Features.Categories.Queries.GetFullCategories;
using ELearning.Application.Features.Categories.Queries.GetSubCategories;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[Route("api/categories")]
[ApiController]
public class CategoryController : ControllerBase
{
    private readonly IMediator _mediator;

    public CategoryController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("full-categories")]
    public async Task<IActionResult> GetFullCategories()
    {
        var result = await _mediator.Send(new GetFullCategoriesQuery());

        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }
        return StatusCode(result.Status, result.Message);
    }

    [HttpGet]
    public async Task<IActionResult> GetCategories()
    {
        var result = await _mediator.Send(new GetCategoriesQuery());

        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }
        return StatusCode(result.Status, result.Message);
    }

    [HttpGet("{id}/subcategories")]
    public async Task<IActionResult> GetSubCategories(int id)
    {
        var result = await _mediator.Send(new GetSubCategoriesQuery(id));

        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }
        return StatusCode(result.Status, result.Message);
    }

    [HttpGet("explore-metadata")]
    public async Task<IActionResult> GetExploreMetadata([FromQuery] string categorySlug, [FromQuery] string? subCategorySlug = null)
    {
        var result = await _mediator.Send(new GetExploreMetadataQuery(categorySlug, subCategorySlug));
        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }
        return StatusCode(result.Status, result.Message);
    }
}



using ELearning.Application.Features.Coupons.Commands.CreateCoupon;
using ELearning.Application.IRepositories;
using ELearning.Models.Entities;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;


[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CouponController : ControllerBase
{
    private readonly IMediator _mediator;

    public CouponController(IMediator mediator)
    {
        _mediator = mediator;
    }

    // [HttpGet]
    // public async Task<ActionResult<List<Coupon>>> GetCoupons()
    // {
    //     var coupons = await _unitOfWork.Repository<Coupon>().GetAllAsync();
    //     return Ok(coupons);
    // }

    // [HttpGet("{id:guid}")]
    // [Authorize(Roles = "Admin")]
    // public async Task<ActionResult<Coupon>> GetCoupon(Guid id)
    // {
    //     var coupon = await _unitOfWork.Repository<Coupon>().GetByIdAsync(id);
    //     if (coupon == null) return NotFound();
    //     return Ok(coupon);
    // }

    [HttpPost]
    public async Task<ActionResult> CreateCoupon([FromQuery] long courseId, [FromForm] CreateCouponRequest request)
    {
        var command = new CreateCouponCommand(courseId, request);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }
        return BadRequest(result.Message);
    }

    // [HttpPut("{id:guid}")]
    // public async Task<ActionResult> UpdateCoupon(long id, Coupon coupon)
    // {
    //     if (id != coupon.Id) return BadRequest();
    //     _unitOfWork.Repository<Coupon>().Update(coupon);
    //     await _unitOfWork.SaveChangesAsync();
    //     return NoContent();
    // }

    // [HttpDelete("{id:guid}")]
    // public async Task<ActionResult> DeleteCoupon(Guid id)
    // {
    //     var coupon = await _unitOfWork.Repository<Coupon>().GetByIdAsync(id);
    //     if (coupon == null) return NotFound();
    //     _unitOfWork.Repository<Coupon>().Remove(coupon);
    //     await _unitOfWork.SaveChangesAsync();
    //     return NoContent();
    // }
}
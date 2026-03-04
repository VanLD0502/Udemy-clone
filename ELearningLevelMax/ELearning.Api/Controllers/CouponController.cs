using ELearning.Application.IRepositories;
using ELearning.Models.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;


[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CouponController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;

    public CouponController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<ActionResult<List<Coupon>>> GetCoupons()
    {
        var coupons = await _unitOfWork.Repository<Coupon>().GetAllAsync();
        return Ok(coupons);
    }

    [HttpGet("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<Coupon>> GetCoupon(Guid id)
    {
        var coupon = await _unitOfWork.Repository<Coupon>().GetByIdAsync(id);
        if (coupon == null) return NotFound();
        return Ok(coupon);
    }

    [HttpPost]
    public async Task<ActionResult> CreateCoupon(Coupon coupon)
    {
        _unitOfWork.Repository<Coupon>().Add(coupon);
        await _unitOfWork.SaveChangesAsync();
        return CreatedAtAction(nameof(GetCoupon), new { id = coupon.Id }, coupon);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult> UpdateCoupon(Guid id, Coupon coupon)
    {
        if (id != coupon.Id) return BadRequest();
        _unitOfWork.Repository<Coupon>().Update(coupon);
        await _unitOfWork.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> DeleteCoupon(Guid id)
    {
        var coupon = await _unitOfWork.Repository<Coupon>().GetByIdAsync(id);
        if (coupon == null) return NotFound();
        _unitOfWork.Repository<Coupon>().Remove(coupon);
        await _unitOfWork.SaveChangesAsync();
        return NoContent();
    }
}
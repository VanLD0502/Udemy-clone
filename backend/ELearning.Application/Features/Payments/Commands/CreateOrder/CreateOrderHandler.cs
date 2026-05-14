using ELearning.Application.Features.Payments.DTOs;

using ELearning.Application.Common;

using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using MediatR;
using Microsoft.AspNetCore.Http;
using ELearning.Domain.Enums;
using ELearning.Application.Features.Enrollments.Commands;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Configuration;

namespace ELearning.Application.Features.Payments.Commands.CreateOrder;

public class CreateOrderResponse
{
    [JsonPropertyName("transactionId")]
    public string TransactionId { get; init; } = string.Empty;

    [JsonPropertyName("redirectUrl")]
    public string RedirectUrl { get; init; } = string.Empty;

    [JsonPropertyName("clientSecret")]
    public string? ClientSecret { get; init; } // Dành cho Stripe nếu cần xác thực thêm (3DSecure)
}
public record CreateOrderCommand(
    List<decimal> ListPrice, 
    string? GlobalCouponCode, 
    string ProviderKey,
    long? CourseId = null,
    string? CourseCouponCode = null,
    OrderType Type = OrderType.Cart
) : IRequest<Result<CreateOrderResponse>>;

public class CreateOrderHandler : IRequestHandler<CreateOrderCommand, Result<CreateOrderResponse>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _currentUserService;
    private readonly ICouponService _couponService;
    private readonly PaymentStrategyRouter _router;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IJobService _jobService;
    private readonly ICouponService _couponPricingService;
    private readonly IConfiguration _config;

    public CreateOrderHandler(IUnitOfWork unitOfWork, IIdentityService currentUserService, ICouponService couponService, PaymentStrategyRouter router, IPriceMatrixCache priceMatrixCache, IHttpContextAccessor httpContextAccessor, IJobService jobService, ICouponService couponPricingService, IConfiguration config)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _couponService = couponService;
        _router = router;
        _priceMatrixCache = priceMatrixCache;
        _httpContextAccessor = httpContextAccessor;
        _jobService = jobService;
        _couponPricingService = couponPricingService;
        _config = config;
    }

    public async Task<Result<CreateOrderResponse>> Handle(CreateOrderCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();
        var globalCouponCache = await _couponService.GetGlobalCouponAsync();

        if (!string.IsNullOrEmpty(request.GlobalCouponCode) && request.GlobalCouponCode != globalCouponCache?.Code)
        {
            return Result<CreateOrderResponse>.Failure("Invalid global coupon code.");
        }

        var newOrder = new Order
        {
            UserId = userId,
            Type = request.Type
        };
        var HttpContextRequest = _httpContextAccessor.HttpContext!.Request;

        await _unitOfWork.BeginTransactionAsync();
        try
        {
            if (request.Type == OrderType.Direct)
            {
                if (!request.CourseId.HasValue)
                {
                    return Result<CreateOrderResponse>.Failure("Course ID is required for direct enrollment.");
                }

                var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(
                    predicate: c => c.Id == request.CourseId.Value,
                    includes: [c => c.PriceTier!]
                );

                if (course == null)
                {
                    return Result<CreateOrderResponse>.Failure("Course not found.");
                }

                var validationResult = await IsValidCourse(userId, course);
                if (!validationResult.IsSuccess)
                {
                    return Result<CreateOrderResponse>.Failure(validationResult.Message!);
                }

                var currencyCode = _currentUserService.GetCurrencyCode();
                var basePrice = _priceMatrixCache.GetPrice(course.PriceTierId ?? 0, currencyCode);
                var finalPrice = basePrice;
                long? appliedCouponId = null;

                // Validate and apply Course Coupon if provided
                if (!string.IsNullOrEmpty(request.CourseCouponCode))
                {
                    var coupon = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == request.CourseCouponCode);
                    if (coupon == null)
                    {
                        return Result<CreateOrderResponse>.Failure("Mã giảm giá không hợp lệ.");
                    }

                    var pricingResult = await _couponPricingService.CalculateDiscountAsync(coupon, course, basePrice);
                    if (!pricingResult.IsSuccess)
                    {
                        return Result<CreateOrderResponse>.Failure(pricingResult.Message!);
                    }

                    finalPrice = pricingResult.Data;
                    appliedCouponId = coupon.Id;
                }

                if (request.ListPrice.Count != 1 || request.ListPrice[0] != finalPrice)
                {
                     return Result<CreateOrderResponse>.Failure($"Price mismatch. Expected: {finalPrice}, Received: {(request.ListPrice.Any() ? request.ListPrice[0] : "None")}");
                }

                newOrder.OrderItems.Add(new OrderItem
                {
                    CourseId = course.Id,
                    BasePrice = basePrice,
                    FinalPrice = finalPrice,
                    CouponId = appliedCouponId
                });
            }
            else
            {
                var cart = await _unitOfWork.Repository<Cart>().FirstOrDefaultAsync(c => c.UserId == userId);
                if (cart == null)
                {
                    return Result<CreateOrderResponse>.Failure("Cart is empty.");
                }
                var cartItems = await _unitOfWork.Repository<CartItem>().GetAllAsync(ci => ci.CartId == cart.Id && ci.IsSelected, includes: ci => ci.Course);

                if (!cartItems.Any())
                {
                    return Result<CreateOrderResponse>.Failure("No items selected in the cart.");
                }

                if (request.ListPrice.Count != cartItems.Count)
                {
                    return Result<CreateOrderResponse>.Failure("Price mismatch. Please refresh the page and try again.");
                }

                var couponIds = cartItems.Where(ci => ci.CouponId.HasValue).Select(ci => ci.CouponId!.Value).Distinct().ToList();
                var couponDict = new Dictionary<long, decimal>();
                var coupons = await _unitOfWork.Repository<Coupon>().GetAllAsync(c => couponIds.Contains(c.Id) && c.IsActive && c.ExpiryDate > DateTime.UtcNow);

                if (couponIds.Count > coupons.Count)
                {
                    return Result<CreateOrderResponse>.Failure("One or more coupons are invalid or expired.");
                }

                foreach (var coupon in coupons)
                {
                    couponDict[coupon.Id] = coupon.DiscountValue;
                }

                for (int i = 0; i < cartItems.Count; i++)
                {
                    var item = cartItems[i];
                    var validationResult = await IsValidCourse(userId, item.Course);
                    if (!validationResult.IsSuccess)
                    {
                        return Result<CreateOrderResponse>.Failure(validationResult.Message!);
                    }

                    var currencyCode = _currentUserService.GetCurrencyCode();
                    var basePrice = _priceMatrixCache.GetPrice(item.Course.PriceTierId ?? 0, currencyCode);
                    var finalPrice = basePrice - (item.CouponId.HasValue && couponDict.ContainsKey(item.CouponId.Value) ? couponDict[item.CouponId.Value] * basePrice : 0);

                    if (finalPrice != request.ListPrice[i])
                    {
                        return Result<CreateOrderResponse>.Failure($"Price mismatch for course {item.Course.Title}. Expected: {finalPrice}, Received: {request.ListPrice[i]}");
                    }

                    newOrder.OrderItems.Add(new OrderItem
                    {
                        CourseId = item.CourseId,
                        BasePrice = basePrice,
                        FinalPrice = finalPrice,
                        CouponId = item.CouponId
                    });
                }
            }

            newOrder.BasePrice = newOrder.OrderItems.Sum(oi => oi.BasePrice);
            newOrder.FinalPrice = newOrder.OrderItems.Sum(oi => oi.FinalPrice);

            _unitOfWork.Repository<Order>().Add(newOrder);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            // Handle Free Course (Price = 0)
            if (newOrder.FinalPrice == 0)
            {
                newOrder.Status = OrderStatus.Paid;
                newOrder.Provider = "Free";
                newOrder.TransactionId = "FREE-" + Guid.NewGuid().ToString("N").ToUpper()[..10];

                await _unitOfWork.SaveChangesAsync(cancellationToken);
                await _unitOfWork.CommitAsync(cancellationToken);

                _jobService.Enqueue<IMediator>(x => x.Send(new ELearning.Application.Features.Enrollments.Commands.EnrollCourseCommand(newOrder.Id), CancellationToken.None));

                return Result<CreateOrderResponse>.Success(new CreateOrderResponse
                {
                    TransactionId = newOrder.TransactionId,
                    RedirectUrl = $"{_config["FrontendUrl"]}/payment/success?direct=true"
                });
            }

            var paymentRequest = new PaymentRequest
            {
                OrderId = newOrder.Id,
                Amount = newOrder.FinalPrice,
                Currency = _currentUserService.GetCurrencyCode(),
                ProviderKey = request.ProviderKey,
                IpAddress = HttpContextRequest.HttpContext?.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1"
            };

            var provider = _router.Resolve(paymentRequest.ProviderKey);
            var result = await provider.ProcessAsync(paymentRequest);

            if (!result.Success)
            {
                return Result<CreateOrderResponse>.Failure("Payment processing failed: " + result.ErrorMessage);
            }

            newOrder.Provider = result.ProviderKey;
            newOrder.TransactionId = result.TransactionId;
            newOrder.Status = OrderStatus.Pending;

            await _unitOfWork.SaveChangesAsync(cancellationToken);
            await _unitOfWork.CommitAsync(cancellationToken);

            return Result<CreateOrderResponse>.Success(new CreateOrderResponse
            {
                TransactionId = result.TransactionId,
                RedirectUrl = result.RedirectUrl!,
                ClientSecret = result.RequiredActionSecret
            });
        }
        catch (Exception ex)
        {
            await _unitOfWork.RollbackAsync(cancellationToken);
            return Result<CreateOrderResponse>.Failure($"Failed to create order: {ex.Message}");
        }
    }

    private async Task<Result<bool>> IsValidCourse(long userId, Course course)
    {
        if (course.Status != CourseStatus.Published)
        {
            return Result<bool>.Failure($"Khóa học '{course.Title}' hiện không khả dụng để mua.");
        }

        var isEnrolled = await _unitOfWork.Repository<Enrollment>().AnyAsync(e => e.UserId == userId && e.CourseId == course.Id);
        if (isEnrolled)
        {
            return Result<bool>.Failure($"Bạn đã sở hữu khóa học '{course.Title}' rồi.");
        }

        if (course.InstructorId == userId)
        {
             return Result<bool>.Failure($"Bạn không thể mua khóa học của chính mình.");
        }

        return Result<bool>.Success(true);
    }
}






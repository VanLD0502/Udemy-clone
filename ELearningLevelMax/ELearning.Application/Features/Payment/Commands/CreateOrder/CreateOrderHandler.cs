
using ELearning.Application.Common;
using ELearning.Application.DTOs.Payment;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using ELearning.Domain.Enums;
using ELearning.Models.Entities;
using MediatR;
using Microsoft.AspNetCore.Http;
using PaymentDemo.Core.Services;
namespace ELearning.Application.Features.Payments.Commands.CreateOrder;

public class CreateOrderRespone
{
    public string TransactionId { get; init; } = string.Empty;
    public string RedirectUrl { get; init; } = string.Empty;
    public string? ClientSecret { get; init; } // Dành cho Stripe nếu cần xác thực thêm (3DSecure)
}
public record CreateOrderCommand(List<decimal> ListPrice, string? GlobalCouponCode, string ProviderKey) : IRequest<Result<CreateOrderRespone>>;
public class CreateOrderHandler : IRequestHandler<CreateOrderCommand, Result<CreateOrderRespone>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _currentUserService;
    private readonly ICouponService _couponService;
    private readonly PaymentStrategyRouter _router;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IJobService _jobService;
    public CreateOrderHandler(IUnitOfWork unitOfWork, IIdentityService currentUserService, ICouponService couponService, PaymentStrategyRouter router, IPriceMatrixCache priceMatrixCache, IHttpContextAccessor httpContextAccessor, IJobService jobService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _couponService = couponService;
        _router = router;
        _priceMatrixCache = priceMatrixCache;
        _httpContextAccessor = httpContextAccessor;
        _jobService = jobService;
    }
    public async Task<Result<CreateOrderRespone>> Handle(CreateOrderCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.GetUserId();
        var globalCouponCache = await _couponService.GetGlobalCouponAsync();

        if (!string.IsNullOrEmpty(request.GlobalCouponCode) && request.GlobalCouponCode != globalCouponCache?.Code)
        {
            return Result<CreateOrderRespone>.Failure("Invalid global coupon code.");
        }

        var newOrder = new Order
        {
            UserId = userId,
        };
        var Request = _httpContextAccessor.HttpContext!.Request;

        await _unitOfWork.BeginTransactionAsync();
        try
        {
            var cart = await _unitOfWork.Repository<Cart>().FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null)
            {
                return Result<CreateOrderRespone>.Failure("Cart is empty.");
            }
            var cartItems = await _unitOfWork.Repository<CartItem>().GetAllAsync(ci => ci.CartId == cart.Id && ci.IsSelected, includes: ci => ci.Course);

            var couponIds = cartItems.Where(ci => ci.CouponId.HasValue).Select(ci => ci.CouponId!.Value).Distinct().ToList();
            //Validate coupons and build a dictionary of couponId to couponCode
            var couponDict = new Dictionary<long, decimal>();
            var coupons = await _unitOfWork.Repository<Coupon>().GetAllAsync(c => couponIds.Contains(c.Id) && c.IsActive
                && c.ExpiryDate > DateTime.UtcNow);

            if (couponIds.Count > coupons.Count)
            {
                return Result<CreateOrderRespone>.Failure("One or more coupons are invalid or expired.");
            }

            foreach (var coupon in coupons)
            {
                couponDict[coupon.Id] = coupon.DiscountValue;
            }


            if (!cartItems.Any())
            {
                return Result<CreateOrderRespone>.Failure("No items selected in the cart.");
            }

            if (request.ListPrice.Count != cartItems.Count)
            {
                return Result<CreateOrderRespone>.Failure("Price mismatch. Please refresh the page and try again.");
            }

            _unitOfWork.Repository<Order>().Add(newOrder);
            for (int i = 0; i < cartItems.Count; i++)
            {
                var item = cartItems[i];

                if (!IsValidCourse(userId, item.Course))
                {
                    return Result<CreateOrderRespone>.Failure($"Course with ID {item.CourseId} is not valid for purchase.");
                }

                var currencyCode = _currentUserService.GetCurrencyCode();
                var basePrice = _priceMatrixCache.GetPrice(item.Course.PriceTierId ?? 0, currencyCode);
                var finalPrice = basePrice - (item.CouponId.HasValue && couponDict.ContainsKey(item.CouponId.Value) ? couponDict[item.CouponId.Value] * basePrice : 0);

                if (finalPrice != request.ListPrice[i])
                {
                    return Result<CreateOrderRespone>.Failure("Price mismatch for course " + item.Course.Title + ". Please refresh the page and try again." + $"Expected: {finalPrice}, Received: {request.ListPrice[i]}");
                }

                var orderItem = new OrderItem
                {
                    CourseId = item.CourseId,
                    BasePrice = basePrice,
                    FinalPrice = finalPrice,
                    CouponId = item.CouponId
                };

                newOrder.OrderItems.Add(orderItem);
            }

            // _unitOfWork.Repository<CartItem>().RemoveRange(cartItems);
            newOrder.BasePrice = newOrder.OrderItems.Sum(oi => oi.BasePrice);
            newOrder.FinalPrice = newOrder.OrderItems.Sum(oi => oi.FinalPrice);

            await _unitOfWork.SaveChangesAsync(cancellationToken);
            var paymentRequest = new PaymentRequest
            {
                OrderId = newOrder.Id,
                Amount = newOrder.FinalPrice,
                Currency = _currentUserService.GetCurrencyCode(),
                ProviderKey = request.ProviderKey,
                IpAddress = Request.HttpContext?.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1"
            };
            var provider = _router.Resolve(paymentRequest.ProviderKey);
            var result = await provider.ProcessAsync(paymentRequest);

            if (!result.Success)
            {
                return Result<CreateOrderRespone>.Failure("Payment processing failed: " + result.ErrorMessage);
            }
            Console.WriteLine($"Payment processed successfully for Order {newOrder.Id} with Provider: {result.ProviderKey}, TransactionId: {result.TransactionId}");

            newOrder.Provider = result.ProviderKey;
            newOrder.TransactionId = result.TransactionId;

            if (result.ProviderKey == "mock")
            {
                newOrder.Status = OrderStatus.Paid;
                // Trigger Enroll Course ngay lập tức cho Mock Payment
                _jobService.Enqueue<IMediator>(x => x.Send(new ELearning.Application.Features.Enrollments.Commands.EnrollCourseCommand(newOrder.Id), CancellationToken.None));
            }
            else
            {
                newOrder.Status = OrderStatus.Pending;
            }

            await _unitOfWork.SaveChangesAsync(cancellationToken);
            await _unitOfWork.CommitAsync(cancellationToken);

            return Result<CreateOrderRespone>.Success(new CreateOrderRespone
            {
                TransactionId = result.TransactionId,
                RedirectUrl = result.RedirectUrl!,
                ClientSecret = result.RequiredActionSecret // Dành cho Stripe nếu cần xác thực thêm (3DSecure)
            });
        }
        catch (Exception ex)
        {
            await _unitOfWork.RollbackAsync(cancellationToken);
            return Result<CreateOrderRespone>.Failure($"Failed to create order: {ex.Message}");
        }
    }

    private bool IsValidCourse(long userId, Course course)
    {
        // Implement your course validation logic here
        // For example, check if the course is active, if the user has access to it, etc.
        // This is a placeholder implementation, you should replace it with your actual validation logic
        // Check enrollment, course availability, user permissions, etc.
        return true;
    }
}
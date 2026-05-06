import React, { useState, useEffect, useRef } from "react";
import { useCartStore } from "@/stores/useCartStore";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "@/lib/axios";
import { toast } from "sonner";
import { 
    ShieldCheck, 
    CheckCircle2, 
    Loader2,
    Lock,
    AlertTriangle
} from "lucide-react";
import Header from "@/shared/components/layouts/Header";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { StripePaymentForm } from "@/features/cart/components/StripePaymentForm";
import { CheckoutSummary } from "../components/CheckoutSummary";
import { CheckoutItemsList } from "../components/CheckoutItemsList";

const stripePromise = loadStripe("pk_test_51TE89FRXfT4KzbbDfF3Gzpns58dgCjyaII0tC5dGBzow037LYfPm1SKVTE0Bt8Ckk5zzxOncz996Ev4hdwiXxcMT000kYUjhpc");

const formatCcy = (num: number) => num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
const formatUsd = (num: number) => Number(num / 25450).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

const PaymentPage = () => {
    const { items, fetchCart } = useCartStore();
    const [searchParams] = useSearchParams();
    const isDirect = searchParams.get("direct") === "true";
    const directCourseId = searchParams.get("courseId");
    const directCoupon = searchParams.get("coupon");

    const [directCourse, setDirectCourse] = useState<any>(null);
    const [isLoadingDirect, setIsLoadingDirect] = useState(isDirect);
    
    const [selectedMethod, setSelectedMethod] = useState<"card" | "paypal" | "vnpay" | "mock">("card");
    const [isProcessing, setIsProcessing] = useState(false);
    const [isStripeProcessing, setIsStripeProcessing] = useState(false);
    const [step, setStep] = useState<"payment" | "processing" | "success">("payment");
    const [orderInfo, setOrderInfo] = useState<any>(null);
    const [agreed, setAgreed] = useState(false);
    const stripeSubmitRef = useRef<HTMLButtonElement>(null);
    const navigate = useNavigate();

    // Xác định items để hiển thị và thanh toán
    const [checkoutItems, setCheckoutItems] = useState<any[]>([]);
    
    useEffect(() => {
        if (isDirect && directCourseId) {
            const fetchDirectCourse = async () => {
                setIsLoadingDirect(true);
                try {
                    // Fetch course info. We need the price after discount/coupon.
                    // Let's use the coupon apply API or just get course detail and apply coupon logic.
                    // Better yet, the Backend should have a "GetCheckoutInfo" API.
                    // For now, let's just get course detail.
                    const res = await api.get(`/courses/${directCourseId}`);
                    const course = res.data;
                    
                    let price = course.priceInfo?.amount || 0;
                    let discountedPrice = course.discountPriceInfo?.amount || price;
                    let formattedDiscountedPrice = course.discountPriceInfo?.formattedPrice || course.priceInfo?.formattedPrice;

                    // Apply coupon if provided
                    if (directCoupon) {
                        try {
                            const couponRes = await api.post("/coupon/apply", {
                                code: directCoupon,
                                courseId: directCourseId
                            });
                            discountedPrice = couponRes.data.discountedPrice;
                            formattedDiscountedPrice = formatCcy(discountedPrice);
                        } catch (e) {
                            console.error("Failed to apply coupon in checkout", e);
                        }
                    }

                    const directItem = {
                        id: course.id,
                        courseId: course.id,
                        title: course.title,
                        thumbnail: course.thumbnailUrl || (course.thumbnailKey ? `${import.meta.env.VITE_API_URL}/media/images/${course.thumbnailKey}` : ""),
                        instructorName: course.instructorName,
                        price: price,
                        discountedPrice: discountedPrice,
                        discountedPriceInfo: { formattedPrice: formattedDiscountedPrice }
                    };
                    
                    setDirectCourse(course);
                    setCheckoutItems([directItem]);
                } catch (error) {
                    console.error("Failed to fetch direct course", error);
                    toast.error("Không thể tải thông tin khóa học.");
                    navigate("/cart");
                } finally {
                    setIsLoadingDirect(false);
                }
            };
            fetchDirectCourse();
        } else {
            // Cart flow
            const selected = items.filter(item => item.isSelected);
            setCheckoutItems(selected);
        }
    }, [isDirect, directCourseId, directCoupon, items, navigate]);

    const totalPrice = checkoutItems.reduce((sum, item) => sum + item.discountedPrice, 0);
    const originalTotal = checkoutItems.reduce((sum, item) => sum + (item.price || item.discountedPrice), 0);
    const discountAmount = originalTotal - totalPrice;

    useEffect(() => {
        // Fetch cart nếu danh sách item trống và không phải direct buy
        if (!isDirect && items.length === 0) {
            fetchCart();
        }
    }, [items.length, fetchCart, isDirect]);

    useEffect(() => {
        // Nếu đã fetch xong mà vẫn không có item nào được chọn, chuyển về giỏ hàng
        if (!isDirect && items.length > 0 && checkoutItems.length === 0 && step === "payment") {
            navigate("/cart");
        }
    }, [items.length, checkoutItems.length, navigate, step, isDirect]);

    const handleExternalPayment = async (provider: "paypal" | "vnpay") => {
        if (!agreed) {
            toast.error("Vui lòng xác nhận đồng ý với Điều khoản dịch vụ");
            return;
        }

        setIsProcessing(true);
        try {
            // Lấy danh sách giá sau giảm (DiscountedPrice) của các item
            const listPrice = checkoutItems.map(item => item.discountedPrice);
            
            // Lấy mã giảm giá toàn cầu (nếu có) từ store
            const currentGlobalCode = useCartStore.getState().globalCode;

            const payload: any = {
                listPrice,
                providerKey: provider,
                globalCouponCode: currentGlobalCode || (isDirect ? directCoupon : "") || "" 
            };

            if (isDirect && directCourseId) {
                payload.courseId = directCourseId;
                payload.type = 1; // OrderType.Direct
            }

            const response = await api.post("/Checkout", payload);

            // Xử lý chuyển hướng thanh toán
            if (response.data && response.data.redirectUrl) {
                window.location.href = response.data.redirectUrl;
            } else if (response.data && response.data.paymentUrl) {
                window.location.href = response.data.paymentUrl;
            } else if (typeof response.data === 'string' && response.data.startsWith('http')) {
                window.location.href = response.data;
            } else {
                toast.error("Không nhận được URL thanh toán hợp lệ từ hệ thống.");
                setIsProcessing(false);
            }
        } catch (error: any) {
            console.error("Payment Error:", error);
            const errorMessage = error.response?.data || "Khởi tạo thanh toán thất bại. Vui lòng thử lại.";
            toast.error(errorMessage);
            setIsProcessing(false);
        } 
    };

    const handleMockPayment = async () => {
        if (!agreed) {
            toast.error("Vui lòng xác nhận đồng ý với Điều khoản dịch vụ");
            return;
        }

        setIsProcessing(true);
        setStep("processing");
        try {
            const listPrice = checkoutItems.map(item => item.discountedPrice);
            const currentGlobalCode = useCartStore.getState().globalCode;

            const payload: any = {
                listPrice,
                providerKey: "mock",
                globalCouponCode: currentGlobalCode || (isDirect ? directCoupon : "") || "" 
            };

            if (isDirect && directCourseId) {
                payload.courseId = directCourseId;
                payload.type = 1; // OrderType.Direct
            }

            const response = await api.post("/Checkout", payload);

            if (response.data) {
                setOrderInfo(response.data);
                setStep("success");
                if (!isDirect) {
                    fetchCart(); // Xóa giỏ hàng sau khi thành công nếu là cart flow
                }
            } else {
                toast.error("Có lỗi xảy ra khi tạo đơn hàng dùng thử.");
                setStep("payment");
            }
        } catch (error: any) {
            console.error("Mock Payment Error:", error);
            toast.error(error.response?.data || "Thanh toán dùng thử thất bại.");
            setStep("payment");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleGlobalPayClick = () => {
        if (!agreed) {
            toast.error("Vui lòng xác nhận đồng ý với Điều khoản dịch vụ");
            return;
        }

        if (selectedMethod === "card") {
            setIsStripeProcessing(true);
            stripeSubmitRef.current?.click();
        } else if (selectedMethod === "mock") {
            handleMockPayment();
        } else {
            handleExternalPayment(selectedMethod);
        }
    };

    const handleStripeError = () => {
        setIsStripeProcessing(false);
    };

    if (step === "processing") {
        return (
            <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
                <div className="text-center space-y-3">
                    <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
                    <p className="text-xs font-medium text-slate-500">Đang xử lý kết nối an toàn...</p>
                </div>
            </div>
        );
    }

    if (step === "success") {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-none p-8 text-center border border-slate-200 dark:border-slate-800">
                    <CheckCircle2 size={40} className="text-emerald-500 mx-auto mb-4" />
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Thanh toán hoàn tất!</h2>
                    <p className="text-slate-500 text-xs mb-6">Bạn đã có thể tham gia khóa học ngay bây giờ.</p>
                    <button 
                        onClick={() => navigate("/my-courses")}
                        className="w-full bg-primary text-white font-bold py-3 rounded-none hover:bg-blue-700 transition-colors text-sm"
                    >
                        Vào học ngay
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#fcfcfc] dark:bg-slate-950 transition-colors duration-300 font-sans">
            <Header />
            
            <main className="max-w-5xl mx-auto px-4 py-8">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-6 uppercase tracking-tight">Thanh toán</h1>
                
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    {/* Cột Trái: Phương thức & Items */}
                    <div className="lg:col-span-8 space-y-6">
                        
                        {/* 1. Payment Methods List (Sharp Stacked) */}
                        <div className="bg-white dark:bg-slate-900 rounded-none border border-slate-200 dark:border-slate-800 overflow-hidden shadow-none">
                            
                            {/* Stripe - Card */}
                            <div className={`border-b border-slate-200 dark:border-slate-800 transition-colors ${selectedMethod === 'card' ? 'bg-blue-50/30' : ''}`}>
                                <label className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setSelectedMethod('card')}>
                                    <input type="radio" checked={selectedMethod === 'card'} readOnly className="w-4 h-4 accent-primary cursor-pointer mt-0.5" />
                                    <div className="flex-1 flex items-center justify-between">
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Thẻ tín dụng (Stripe)</span>
                                        <div className="flex gap-1 items-center">
                                            <span className="text-[9px] px-1 py-0.5 border border-slate-300 text-slate-500 font-black rounded-[2px] tracking-tighter bg-white shadow-sm">VISA</span>
                                            <span className="text-[9px] px-1 py-0.5 border border-slate-300 text-slate-500 font-black rounded-[2px] tracking-tighter bg-white shadow-sm">MASTER</span>
                                            <span className="text-[9px] px-1 py-0.5 border border-slate-600 bg-slate-900 text-white font-black rounded-[2px] tracking-tighter">STRIPE</span>
                                        </div>
                                    </div>
                                </label>
                                {selectedMethod === 'card' && (
                                    <div className="px-10 pb-5">
                                        <div className="max-w-sm pt-2">
                                            <Elements stripe={stripePromise}>
                                                <StripePaymentForm 
                                                    listPrice={checkoutItems.map(item => item.discountedPrice)}
                                                    globalCouponCode={useCartStore.getState().globalCode || (isDirect ? directCoupon : "") || ""}
                                                    courseId={isDirect ? directCourseId || undefined : undefined}
                                                    type={isDirect ? 1 : undefined}
                                                    formattedAmount={formatCcy(totalPrice)}
                                                    onSuccess={(info) => {
                                                        setIsStripeProcessing(false);
                                                        setOrderInfo(info);
                                                        setStep("success");
                                                        if (!isDirect) {
                                                            fetchCart();
                                                        }
                                                    }}
                                                    onError={handleStripeError}
                                                    submitButtonRef={stripeSubmitRef}
                                                    hideButton={true}
                                                />
                                            </Elements>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* PayPal */}
                            <div className={`border-b border-slate-200 dark:border-slate-800 transition-colors ${selectedMethod === 'paypal' ? 'bg-blue-50/30' : ''}`}>
                                <label className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setSelectedMethod('paypal')}>
                                    <input type="radio" checked={selectedMethod === 'paypal'} readOnly className="w-4 h-4 accent-primary cursor-pointer mt-0.5" />
                                    <div className="flex-1 flex items-center justify-between">
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">PayPal</span>
                                        <span className="text-[9px] px-1.5 py-0.5 bg-[#003087] text-white font-black rounded-[2px] tracking-tighter">PAYPAL</span>
                                    </div>
                                </label>
                                {selectedMethod === 'paypal' && (
                                    <div className="px-10 pb-6 pt-1 space-y-3">
                                        <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm">
                                            Lưu ý: Bạn chọn PayPal, chúng tôi sẽ điều hướng bạn sang trang thanh toán bảo mật của họ để hoàn tất.
                                        </p>
                                        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 p-3 flex gap-2">
                                            <AlertTriangle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-medium text-amber-700 dark:text-amber-400 leading-tight">PayPal không hỗ trợ VND. Số tiền sẽ được quy đổi sang USD.</p>
                                                <p className="text-xs font-black text-slate-700 dark:text-slate-200">USD tương đương: <span className="text-primary">{formatUsd(totalPrice)}</span></p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* VNPAY */}
                            <div className={`border-b border-slate-200 dark:border-slate-800 transition-colors ${selectedMethod === 'vnpay' ? 'bg-blue-50/30' : ''}`}>
                                <label className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setSelectedMethod('vnpay')}>
                                    <input type="radio" checked={selectedMethod === 'vnpay'} readOnly className="w-4 h-4 accent-primary cursor-pointer mt-0.5" />
                                    <div className="flex-1 flex items-center justify-between">
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">VNPAY</span>
                                        <span className="text-[9px] px-1.5 py-0.5 bg-red-600 text-white font-black rounded-[2px] tracking-tighter">VNPAY-QR</span>
                                    </div>
                                </label>
                                {selectedMethod === 'vnpay' && (
                                    <div className="px-10 pb-6 pt-1">
                                        <p className="text-[11px] text-slate-500 max-w-sm">Sử dụng ứng dụng ngân hàng quét mã QR hoặc thẻ ATM nội địa.</p>
                                    </div>
                                )}
                            </div>

                            {/* Mock */}
                            <div className={`transition-colors ${selectedMethod === 'mock' ? 'bg-blue-50/30' : ''}`}>
                                <label className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setSelectedMethod('mock')}>
                                    <input type="radio" checked={selectedMethod === 'mock'} readOnly className="w-4 h-4 accent-primary cursor-pointer mt-0.5" />
                                    <div className="flex-1 flex items-center justify-between">
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Dùng thử (Test)</span>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Sandbox</span>
                                    </div>
                                </label>
                                {selectedMethod === 'mock' && (
                                    <div className="px-10 pb-6 pt-1">
                                        <p className="text-[11px] font-bold text-orange-600 italic">Đây là môi trường kiểm thử. Không tốn phí thật.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 2. Compact Order Details */}
                        <CheckoutItemsList selectedItems={checkoutItems} formatCcy={formatCcy} />
                    </div>

                    {/* Cột Phải: Order Summary Tinh gọn */}
                    <CheckoutSummary 
                        originalTotal={originalTotal}
                        discountAmount={discountAmount}
                        totalPrice={totalPrice}
                        agreed={agreed}
                        setAgreed={setAgreed}
                        isProcessing={isProcessing}
                        isStripeProcessing={isStripeProcessing}
                        handleGlobalPayClick={handleGlobalPayClick}
                        formatCcy={formatCcy}
                    />
                </div>
            </main>
        </div>
    );
};

export default PaymentPage;

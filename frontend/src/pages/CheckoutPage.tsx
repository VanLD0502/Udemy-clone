import React, { useState, useEffect, useRef } from "react";
import { useCartStore } from "@/stores/useCartStore";
import { useNavigate } from "react-router-dom";
import api from "@/lib/axios";
import { toast } from "sonner";
import { 
    ShieldCheck, 
    CheckCircle2, 
    Loader2,
    Lock,
    AlertTriangle
} from "lucide-react";
import Header from "@/components/Layouts/Header";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { StripePaymentForm } from "@/components/Checkout/StripePaymentForm";

const stripePromise = loadStripe("pk_test_51TE89FRXfT4KzbbDfF3Gzpns58dgCjyaII0tC5dGBzow037LYfPm1SKVTE0Bt8Ckk5zzxOncz996Ev4hdwiXxcMT000kYUjhpc");

const formatCcy = (num: number) => num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
const formatUsd = (num: number) => Number(num / 25450).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

const PaymentPage = () => {
    const { items, fetchCart, grandTotalInfo } = useCartStore();
    const [selectedMethod, setSelectedMethod] = useState<"card" | "paypal" | "vnpay" | "mock">("card");
    const [isProcessing, setIsProcessing] = useState(false);
    const [isStripeProcessing, setIsStripeProcessing] = useState(false);
    const [step, setStep] = useState<"payment" | "processing" | "success">("payment");
    const [orderInfo, setOrderInfo] = useState<any>(null);
    const [agreed, setAgreed] = useState(false);
    const stripeSubmitRef = useRef<HTMLButtonElement>(null);
    const navigate = useNavigate();

    // Lấy các item được chọn
    const selectedItems = items.filter(item => item.isSelected);
    const totalPrice = selectedItems.reduce((sum, item) => sum + item.discountedPrice, 0);
    const originalTotal = selectedItems.reduce((sum, item) => sum + (item.price || item.discountedPrice), 0);
    const discountAmount = originalTotal - totalPrice;

    useEffect(() => {
        // Fetch cart nếu danh sách item trống (ví dụ khi F5 trang)
        if (items.length === 0) {
            fetchCart();
        }
    }, [items.length, fetchCart]);

    useEffect(() => {
        // Nếu đã fetch xong mà vẫn không có item nào được chọn, chuyển về giỏ hàng
        if (items.length > 0 && selectedItems.length === 0 && step === "payment") {
            navigate("/cart");
        }
    }, [items.length, selectedItems.length, navigate, step]);

    const handleExternalPayment = async (provider: "paypal" | "vnpay") => {
        if (!agreed) {
            toast.error("Vui lòng xác nhận đồng ý với Điều khoản dịch vụ");
            return;
        }

        setIsProcessing(true);
        try {
            // Lấy danh sách giá sau giảm (DiscountedPrice) của các item được chọn
            const listPrice = selectedItems.map(item => item.discountedPrice);
            
            // Lấy mã giảm giá toàn cầu (nếu có) từ store
            const currentGlobalCode = useCartStore.getState().globalCode;

            const response = await api.post("/Checkout", {
                listPrice,
                providerKey: provider,
                globalCouponCode: currentGlobalCode || "" 
            });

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
            const listPrice = selectedItems.map(item => item.discountedPrice);
            const currentGlobalCode = useCartStore.getState().globalCode;

            const response = await api.post("/Checkout", {
                listPrice,
                providerKey: "mock",
                globalCouponCode: currentGlobalCode || "" 
            });

            if (response.data) {
                setOrderInfo(response.data);
                setStep("success");
                fetchCart(); // Xóa giỏ hàng sau khi thành công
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
                                                    listPrice={selectedItems.map(item => item.discountedPrice)}
                                                    globalCouponCode={useCartStore.getState().globalCode}
                                                    formattedAmount={grandTotalInfo?.formattedPrice || formatCcy(totalPrice)}
                                                    onSuccess={(info) => {
                                                        setIsStripeProcessing(false);
                                                        setOrderInfo(info);
                                                        setStep("success");
                                                        fetchCart();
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
                        <div className="space-y-3">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">Chi tiết khóa học</h3>
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden rounded-none">
                                {selectedItems.map((item, idx) => (
                                    <div key={item.id} className={`flex items-center gap-4 p-4 ${idx !== selectedItems.length - 1 ? 'border-b border-slate-100 dark:border-slate-800' : ''}`}>
                                        <div className="size-16 bg-slate-100 border border-slate-100 dark:border-slate-800 flex-shrink-0 animate-in fade-in zoom-in duration-300">
                                            <img src={item.thumbnail} className="w-full h-full object-cover" alt={item.title} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate mb-1">{item.title}</p>
                                            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Giảng viên: <span className="text-slate-500 dark:text-slate-300">{item.instructorName || 'LearnSphere Expert'}</span></p>
                                        </div>
                                        <div className="text-sm font-black text-primary text-right">
                                            {item.discountedPriceInfo?.formattedPrice || formatCcy(item.discountedPrice)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Cột Phải: Order Summary Tinh gọn */}
                    <div className="lg:col-span-4 lg:sticky lg:top-24">
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-5 rounded-none shadow-sm">
                            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight border-b border-slate-100 dark:border-slate-800 pb-3">Tóm tắt</h3>
                            
                            <div className="space-y-2.5">
                                <div className="flex justify-between text-xs font-medium text-slate-500">
                                    <span>Giá niêm yết</span>
                                    <span className="line-through">{useCartStore.getState().originalTotalInfo?.formattedPrice || formatCcy(originalTotal)}</span>
                                </div>
                                {discountAmount > 0 && (
                                    <div className="flex justify-between text-xs font-bold text-emerald-600">
                                        <span>Ưu đãi áp dụng</span>
                                        <span>-{useCartStore.getState().totalDiscountInfo?.formattedPrice || formatCcy(discountAmount)}</span>
                                    </div>
                                )}
                                <div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />
                                <div className="flex justify-between items-baseline pt-1">
                                    <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase">Phải trả</span>
                                    <span className="text-xl font-black text-primary">{useCartStore.getState().grandTotalInfo?.formattedPrice || formatCcy(totalPrice)}</span>
                                </div>
                            </div>

                            <div className="space-y-4 pt-1">
                                <label className="flex items-start gap-2.5 cursor-pointer group">
                                    <input 
                                        type="checkbox" 
                                        checked={agreed} 
                                        onChange={e => setAgreed(e.target.checked)}
                                        className="mt-0.5 w-3.5 h-3.5 accent-primary border-slate-300" 
                                    />
                                    <span className="text-[10px] text-slate-500 leading-snug font-medium">
                                        Tôi xác nhận đã kiểm tra kỹ đơn hàng và đồng ý với <span className="text-primary font-bold">Điều khoản thanh toán</span>.
                                    </span>
                                </label>

                                <button 
                                    disabled={!agreed || isProcessing || isStripeProcessing}
                                    onClick={handleGlobalPayClick}
                                    className="w-full bg-primary hover:bg-blue-700 disabled:opacity-50 text-white font-black py-3 rounded-none transition-all flex items-center justify-center gap-2 text-xs uppercase"
                                >
                                    {(isProcessing || isStripeProcessing) ? (
                                        <Loader2 className="animate-spin size-3.5" />
                                    ) : (
                                        <>
                                            <Lock size={14} />
                                            Thanh toán ngay
                                        </>
                                    )}
                                </button>
                                
                                <p className="text-[9px] text-center text-slate-400 font-bold leading-normal px-2">
                                    Hệ thống mã hóa AES-256. <span className="text-slate-500 dark:text-slate-300">Hoàn tiền 7 ngày</span> nếu khóa học lỗi.
                                </p>
                            </div>
                            
                            <div className="flex items-center justify-center gap-1.5 pt-3 border-t border-slate-50 dark:border-slate-800">
                                <ShieldCheck size={12} className="text-emerald-500" />
                                <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Secure Checkout System</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PaymentPage;

import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "@/shared/lib/axios";
import { toast } from "sonner";
import { 
    ShieldCheck, 
    CreditCard, 
    ArrowLeft, 
    CheckCircle2, 
    AlertCircle,
    Loader2
} from "lucide-react";
import Header from "@/shared/components/layouts/Header";

const MockPaymentPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    
    const orderId = searchParams.get("orderId");
    const amount = searchParams.get("amount");
    const currency = searchParams.get("currency") || "JPY";

    const formatPrice = (num: number, code: string) => {
        return num.toLocaleString(code === "VND" ? "vi-VN" : "en-US", {
            style: "currency",
            currency: code,
        });
    };

    const handleConfirm = async () => {
        if (!orderId) return;
        
        setIsProcessing(true);
        try {
            // Giả lập delay mạng cho thật
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const response = await api.get(`/Checkout/mock/callback?orderId=${orderId}`);
            
            if (response.data.success) {
                toast.success("Thanh toán giả lập thành công!");
                // Chuyển hướng về trang success chính thức
                navigate(`/payment/success?orderId=${orderId}`);
            } else {
                toast.error("Có lỗi xảy ra trong quá trình xác nhận.");
                setIsProcessing(false);
            }
        } catch (error) {
            console.error("Mock Payment Error:", error);
            toast.error("Thanh toán thất bại.");
            setIsProcessing(false);
        }
    };

    if (!orderId) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center space-y-4">
                    <AlertCircle className="mx-auto text-red-500" size={48} />
                    <h1 className="text-xl font-black text-slate-800">Thiếu thông tin đơn hàng</h1>
                    <p className="text-slate-500 text-sm">Không thể tiến hành thanh toán do thiếu ID đơn hàng.</p>
                    <button 
                        onClick={() => navigate("/cart")}
                        className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl"
                    >
                        Quay lại giỏ hàng
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0f172a] selection:bg-primary/10">
            <Header />
            
            <main className="max-w-7xl mx-auto px-4 pt-32 pb-20 flex justify-center">
                <div className="w-full max-w-[480px] animate-in fade-in slide-in-from-bottom-8 duration-700">
                    {/* Mock Gateway Badge */}
                    <div className="flex justify-center mb-8">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
                            <ShieldCheck size={16} className="text-primary" />
                            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">
                                YaYa Mock Payment Gateway
                            </span>
                        </div>
                    </div>

                    {/* Main Payment Card */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-2xl shadow-primary/5 overflow-hidden">
                        <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                            <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Thanh toán đơn hàng</h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Bạn đang thực hiện thanh toán giả lập cho hệ thống LearnSphere.
                            </p>
                        </div>

                        <div className="p-8 space-y-8">
                            {/* Order Info Section */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-end pb-4 border-b border-dashed border-slate-200 dark:border-slate-800">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã đơn hàng</p>
                                        <p className="text-lg font-mono font-bold text-slate-700 dark:text-slate-300">#{orderId}</p>
                                    </div>
                                    <div className="text-right space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng thanh toán</p>
                                        <p className="text-3xl font-black text-primary">
                                            {formatPrice(Number(amount), currency)}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100/50 dark:border-blue-900/20">
                                    <div className="flex gap-3">
                                        <CreditCard className="text-primary shrink-0" size={20} />
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Mô phỏng thanh toán</p>
                                            <p className="text-[11px] text-slate-500 leading-relaxed">
                                                Đây là môi trường thử nghiệm. Tiền sẽ không bị trừ khỏi tài khoản thật của bạn. 
                                                Hệ thống sẽ ghi danh bạn vào khóa học sau khi nhấn xác nhận.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="space-y-4 pt-4">
                                <button
                                    onClick={handleConfirm}
                                    disabled={isProcessing}
                                    className="w-full group relative flex items-center justify-center gap-3 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black rounded-none transition-all hover:bg-primary dark:hover:bg-primary hover:text-white disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden"
                                >
                                    {isProcessing ? (
                                        <>
                                            <Loader2 size={20} className="animate-spin" />
                                            <span className="uppercase tracking-widest text-xs">Đang xử lý...</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 size={20} className="transition-transform group-hover:scale-110" />
                                            <span className="uppercase tracking-widest text-xs">Xác nhận thanh toán</span>
                                        </>
                                    )}
                                    
                                    {/* Subtle hover shine effect */}
                                    <div className="absolute inset-0 w-1/2 h-full bg-white/10 -skew-x-12 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                                </button>

                                <button
                                    onClick={() => navigate("/checkout")}
                                    disabled={isProcessing}
                                    className="w-full flex items-center justify-center gap-2 py-3 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                                >
                                    <ArrowLeft size={16} />
                                    <span className="text-xs font-bold uppercase tracking-wider">Hủy bỏ & Quay lại</span>
                                </button>
                            </div>
                        </div>

                        {/* Footer Security Note */}
                        <div className="p-6 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 text-center">
                            <p className="text-[10px] text-slate-400 font-medium">
                                Kết nối bảo mật bởi LearnSphere SSL. © 2026 YaYa Team.
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes shimmer {
                    100% { transform: translateX(300%); }
                }
            ` }} />
        </div>
    );
};

export default MockPaymentPage;

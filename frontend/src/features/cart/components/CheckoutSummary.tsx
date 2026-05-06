import React from 'react';
import { Loader2, Lock, ShieldCheck } from 'lucide-react';

interface CheckoutSummaryProps {
    originalTotal: number;
    discountAmount: number;
    totalPrice: number;
    agreed: boolean;
    setAgreed: (agreed: boolean) => void;
    isProcessing: boolean;
    isStripeProcessing: boolean;
    handleGlobalPayClick: () => void;
    formatCcy: (num: number) => string;
}

export const CheckoutSummary: React.FC<CheckoutSummaryProps> = ({
    originalTotal,
    discountAmount,
    totalPrice,
    agreed,
    setAgreed,
    isProcessing,
    isStripeProcessing,
    handleGlobalPayClick,
    formatCcy
}) => {
    return (
        <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-5 rounded-none shadow-sm">
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight border-b border-slate-100 dark:border-slate-800 pb-3">Tóm tắt</h3>
                
                <div className="space-y-2.5">
                    <div className="flex justify-between text-xs font-medium text-slate-500">
                        <span>Giá niêm yết</span>
                        <span className="line-through">{formatCcy(originalTotal)}</span>
                    </div>
                    {discountAmount > 0 && (
                        <div className="flex justify-between text-xs font-bold text-emerald-600">
                            <span>Ưu đãi áp dụng</span>
                            <span>-{formatCcy(discountAmount)}</span>
                        </div>
                    )}
                    <div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />
                    <div className="flex justify-between items-baseline pt-1">
                        <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase">Phải trả</span>
                        <span className="text-xl font-black text-primary">{formatCcy(totalPrice)}</span>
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
    );
};

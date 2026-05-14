import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, History, Home } from "lucide-react";
import Header from "@/shared/components/layouts/Header";

const PaymentSuccessPage = () => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const orderId = searchParams.get("orderId");

	return (
		<div className="min-h-screen bg-[#fcfcfc] dark:bg-slate-950 font-sans">
			<Header />
			
			<main className="max-w-7xl mx-auto px-4 py-20 flex items-center justify-center">
				<motion.div 
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="max-w-md w-full bg-white dark:bg-slate-900 rounded-none p-10 text-center border border-slate-200 dark:border-slate-800 shadow-sm"
				>
					<div className="relative mb-6">
						<CheckCircle2
							size={60}
							className="text-emerald-500 mx-auto"
						/>
						<motion.div 
							initial={{ scale: 0 }}
							animate={{ scale: 1 }}
							transition={{ delay: 0.5 }}
							className="absolute -top-1 -right-1"
						>
							<div className="size-4 bg-emerald-500 rounded-full border-4 border-white dark:border-slate-900" />
						</motion.div>
					</div>

					<h1 className="text-xl font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-tight">
						Hệ thống đã tiếp nhận yêu cầu
					</h1>
					
					<p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8">
						Cảm ơn bạn! Quá trình kích hoạt khóa học đang được xử lý (thường mất 1-3 phút). 
						Bạn có thể theo dõi trạng thái đơn hàng trong lịch sử thanh toán.
					</p>

					{orderId && (
						<div className="bg-slate-50 dark:bg-slate-800/50 p-4 mb-8 text-center border-l-4 border-emerald-500">
							<p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
								Mã đơn hàng của bạn
							</p>
							<p className="text-sm font-mono font-bold text-slate-700 dark:text-slate-200">
								#{orderId}
							</p>
						</div>
					)}

					<div className="space-y-3">
						<button
							onClick={() => navigate("/transactions")}
							className="w-full bg-primary text-white font-bold py-3.5 rounded-none hover:bg-blue-700 transition-all text-[11px] uppercase tracking-widest flex items-center justify-center gap-2"
						>
							<History size={14} />
							Xem lịch sử thanh toán
						</button>
						<button
							onClick={() => navigate("/")}
							className="w-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold py-3.5 border border-slate-200 dark:border-slate-700 rounded-none hover:bg-slate-50 transition-all text-[11px] uppercase tracking-widest flex items-center justify-center gap-2"
						>
							<Home size={14} />
							Về trang chủ
						</button>
					</div>
				</motion.div>
			</main>
		</div>
	);
};

export default PaymentSuccessPage;

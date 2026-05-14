import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { XCircle, RefreshCcw, Home, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/shared/components/ui/button";

const PaymentFailedPage = () => {
	const [searchParams] = useSearchParams();
	const error = searchParams.get("error");
	const orderId = searchParams.get("orderId");

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] flex items-center justify-center p-4">
			<motion.div 
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 p-8 text-center"
			>
				{/* Error Icon */}
				<motion.div 
					initial={{ scale: 0 }}
					animate={{ scale: 1 }}
					transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
					className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6"
				>
					<XCircle className="w-10 h-10 text-rose-500" />
				</motion.div>

				<h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
					Thanh toán thất bại
				</h1>
				
				<p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6">
					Đã có lỗi xảy ra trong quá trình xử lý thanh toán của bạn. 
					Vui lòng kiểm tra lại phương thức thanh toán hoặc thử lại sau.
				</p>

				{error && (
					<div className="bg-rose-50 dark:bg-rose-500/5 rounded-2xl p-4 mb-8 text-left border border-rose-100 dark:border-rose-500/10 flex gap-3">
						<AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
						<div>
							<p className="text-xs font-bold text-rose-400 dark:text-rose-500 uppercase tracking-wider mb-1">
								Chi tiết lỗi
							</p>
							<p className="text-sm font-medium text-rose-700 dark:text-rose-300">
								{error}
							</p>
						</div>
					</div>
				)}

				<div className="space-y-3">
					<Button asChild className="w-full h-12 rounded-xl bg-slate-900 dark:bg-white dark:text-slate-900 font-bold hover:opacity-90 transition-all group">
						<Link to="/checkout">
							<RefreshCcw className="mr-2 h-4 w-4 group-hover:rotate-180 transition-transform duration-500" />
							Thử lại thanh toán
						</Link>
					</Button>
					
					<Button asChild variant="ghost" className="w-full h-12 rounded-xl text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
						<Link to="/">
							<Home className="mr-2 h-4 w-4" />
							Về trang chủ
						</Link>
					</Button>
				</div>

				<p className="mt-8 text-[10px] text-slate-400 dark:text-slate-500">
					Mã đơn hàng: #{orderId || "N/A"}
				</p>
			</motion.div>
		</div>
	);
};

export default PaymentFailedPage;

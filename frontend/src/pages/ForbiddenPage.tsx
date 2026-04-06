import { motion } from "framer-motion";
import { LockKeyhole, Home, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ForbiddenPage = () => {
	const navigate = useNavigate();

	return (
		<div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 overflow-hidden relative">
			{/* Hiệu ứng nền mờ (Glow Effect) - Xanh Blue nhạt */}
			<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-[120px] pointer-events-none" />

			<div className="relative z-10 max-w-2xl w-full text-center">
				{/* Icon Animation */}
				<motion.div
					initial={{ scale: 0.5, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					transition={{
						type: "spring",
						stiffness: 100,
						damping: 15,
						delay: 0.2,
					}}
					className="flex justify-center mb-10"
				>
					<div className="relative">
						{/* Glow effect đằng sau icon */}
						<div className="absolute inset-0 bg-blue-500 rounded-full blur-3xl opacity-20 animate-pulse" />

						<div className="bg-white border border-blue-100 p-8 rounded-[2.5rem] shadow-xl shadow-blue-500/5 relative">
							<LockKeyhole
								size={80}
								className="text-blue-600"
								strokeWidth={1.5}
							/>
						</div>
					</div>
				</motion.div>

				{/* Text Content */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.4 }}
					className="space-y-6"
				>
					<div className="space-y-2">
						<h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight">
							Truy cập{" "}
							<span className="text-blue-600">Bị từ chối</span>
						</h1>
						<div className="h-1.5 w-20 bg-blue-600 mx-auto rounded-full" />
					</div>

					<h2 className="text-xl md:text-2xl font-bold text-slate-800">
						Bạn không có quyền chỉnh sửa khóa học này
					</h2>

					<p className="text-slate-500 max-w-lg mx-auto leading-relaxed text-base font-medium">
						Rất tiếc, bạn chỉ có thể chỉnh sửa các khóa học do chính
						mình tạo ra. Hành động thay đổi nội dung của giảng viên
						khác đã bị hệ thống ngăn chặn để bảo vệ dữ liệu.
					</p>
				</motion.div>

				{/* Action Buttons */}
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ delay: 0.6 }}
					className="flex flex-col sm:flex-row gap-4 justify-center mt-12"
				>
					<button
						onClick={() => navigate(-1)}
						className="group flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate-700 rounded-2xl border border-slate-200 hover:border-blue-300 hover:text-blue-600 transition-all active:scale-95 shadow-sm"
					>
						<ArrowLeft
							size={20}
							className="group-hover:-translate-x-1 transition-transform"
						/>
						Quay lại trang trước
					</button>

					<button
						onClick={() => navigate("/")}
						className="group flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/20 transition-all active:scale-95"
					>
						<Home size={20} />
						Về bảng điều khiển
					</button>
				</motion.div>

				{/* Decorative Bottom Line */}
				<motion.div
					initial={{ scaleX: 0 }}
					animate={{ scaleX: 1 }}
					transition={{ delay: 0.8, duration: 0.8 }}
					className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent mt-16"
				/>

				<div className="mt-6 flex items-center justify-center gap-3">
					<span className="flex h-2 w-2 rounded-full bg-blue-500 animate-ping" />
					<p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.3em]">
						System Protected // User ID Verified
					</p>
				</div>
			</div>
		</div>
	);
};

export default ForbiddenPage;

import React from "react";
import { motion, type Variants } from "framer-motion";
import Header from "@/components/Layouts/Header";

const ForbiddenPage = () => {
	// --- Animation Variants cho Framer Motion (để trang xuất hiện mượt mà) ---
	const containerVariants: Variants = {
		hidden: { opacity: 0 },
		visible: {
			opacity: 1,
			transition: {
				staggerChildren: 0.15, // Tạo hiệu ứng xuất hiện lần lượt cho các phần tử con
			},
		},
	};

	const itemVariants: Variants = {
		hidden: { y: 20, opacity: 0 },
		visible: {
			y: 0,
			opacity: 1,
			transition: { type: "spring" as const, stiffness: 100 },
		},
	};

	return (
		// --- Container chính với bố cục 2 cột (Ảnh bên trái, Chữ bên phải) ---
		// min-h-screen: Đảm bảo trang chiếm toàn bộ chiều cao màn hình
		// bg-white: Màu nền trắng cho Light Mode
		// dark:bg-background-dark: Màu nền tối khi ở Dark Mode
		<div className="min-h-screen bg-white dark:bg-slate-950 font-sans">
			{/* Header tối giản */}
			<Header />
			{/* --- Main Content (Bố cục 2 cột) --- */}
			{/* flex-col md:flex-row: Tự động chuyển thành 1 cột trên điện thoại và 2 cột trên máy tính */}
			<main className="container mx-auto px-6 py-16 md:py-24 flex flex-col md:flex-row items-center gap-12 md:gap-20">
				{/* --- Cột bên trái: Ảnh nhân vật Anime trong suốt --- */}
				{/* md:w-1/2: Chiếm 50% chiều rộng trên máy tính */}
				<motion.div
					variants={itemVariants}
					initial="hidden"
					animate="visible"
					className="w-full md:w-1/2 flex justify-center md:justify-end"
				>
					{/* LƯU Ý: Bạn CẦN thay đổi URL ảnh dưới đây bằng ảnh anime trong suốt (.png) thực tế của bạn */}
					<img
						src="https://png.pngtree.com/thumb_back/fw800/background/20240205/pngtree-anime-girl-japan-with-pink-sakura-tree-image_15621406.jpg" // Thay URL ảnh trong suốt của bạn vào đây
						alt="Forbidden Access Anime"
						className="w-full max-w-[450px] md:max-w-[550px] object-contain"
					/>
				</motion.div>

				{/* --- Cột bên phải: Nội dung văn bản --- */}
				{/* text-center md:text-left: Căn giữa trên điện thoại và căn trái trên máy tính */}
				<motion.div
					variants={itemVariants}
					initial="hidden"
					animate="visible"
					className="w-full md:w-1/2 text-center md:text-left flex flex-col items-center md:items-start"
				>
					{/* Badge nhỏ ở trên */}
					<div className="flex items-center gap-2.5 px-4 py-2 rounded-full border border-blue-100 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/50 mb-6">
						<span className="material-symbols-outlined text-xl text-blue-600 dark:text-blue-500">
							shield_person
						</span>
						<span className="text-sm font-semibold tracking-wide text-blue-700 dark:text-blue-400 uppercase">
							Access Denied / 403 Restricted
						</span>
					</div>

					{/* Tiêu đề chính lớn */}
					<h1 className="text-5xl md:text-6xl font-extrabold mb-8 tracking-tighter leading-tight text-slate-950 dark:text-white">
						Hừm! Ai cho bạn <br />
						vào{" "}
						<span className="text-blue-600 dark:text-blue-500">
							đây? :(
						</span>
					</h1>

					{/* Đoạn mô tả */}
					<p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-12 max-w-[600px]">
						Nguồn tài nguyên này đang bị khóa bởi một thế lực siêu
						nhiên (và em gái anime này). Vui lòng quay đầu xe trước
						khi mọi chuyện tệ hơn!
					</p>

					{/* --- Nút bấm hành động --- */}
					<div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
						<a
							href="/instructor/dashboard"
							className="flex items-center justify-center gap-2.5 rounded-full h-14 px-10 bg-blue-600 text-white text-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all"
						>
							<span className="material-symbols-outlined text-2xl">
								arrow_back
							</span>
							<span>Quay về quản lý</span>
						</a>
						<a
							href="/"
							className="flex items-center justify-center gap-2.5 rounded-full h-14 px-10 border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white text-lg font-semibold hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
						>
							<span className="material-symbols-outlined text-2xl">
								home
							</span>
							<span>Trang chủ</span>
						</a>
					</div>
				</motion.div>
			</main>

			{/* --- Sticky Footer tối giản --- */}
			<footer className="fixed bottom-0 left-0 right-0 border-t border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 px-6 py-4 z-20 backdrop-blur-sm">
				<div className="container mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
					<p className="text-sm text-slate-500 dark:text-slate-500">
						&copy; 2024 YourApp. All rights reserved.
					</p>
					<div className="flex items-center gap-6">
						<a
							href="/help"
							className="text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-500 transition-colors"
						>
							Trợ giúp
						</a>
						<a
							href="/status"
							className="text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-500 transition-colors"
						>
							Tình trạng
						</a>
					</div>
				</div>
			</footer>
		</div>
	);
};

export default ForbiddenPage;

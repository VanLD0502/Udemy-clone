import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Variants } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getMediaUrl } from "@/shared/lib/mediaUtils";

interface BannerItem {
	id: number;
	url: string;
	title: string;
	desc: string;
}

interface BannerProps {
	activeBanner?: {
		title: string;
		subtitle: string;
		imageKey: string;
		linkUrl?: string;
		couponCode?: string;
	};
}

const mock_datas: BannerItem[] = [
	{
		id: 1,
		url: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800",
		title: "Find your fit",
		desc: "Many courses offer free previews.",
	},
	{
		id: 2,
		url: "https://images.unsplash.com/photo-1434031213662-8930740c9455?w=800",
		title: "New Skills",
		desc: "Join over 62 million learners.",
	},
	{
		id: 3,
		url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800",
		title: "Expert Instruction",
		desc: "Find the right instructor for you.",
	},
];

const BannerCarousel: React.FC<BannerProps> = ({ activeBanner }) => {
	// Transform activeBanner to BannerItem format
	const campaignBanner: BannerItem[] = activeBanner
		? [
				{
					id: 999,
					url: getMediaUrl("images", activeBanner.imageKey),
					title: activeBanner.title,
					desc: activeBanner.subtitle,
				},
			]
		: [];

	const banners =
		campaignBanner.length > 0
			? [...campaignBanner, ...mock_datas]
			: mock_datas;

	const [currentIndex, setCurrentIndex] = useState<number>(0);
	const [direction, setDirection] = useState<number>(0);
	const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

	const resetTimer = useCallback(() => {
		if (timerRef.current) clearInterval(timerRef.current);
		timerRef.current = setInterval(() => {
			setDirection(1);
			setCurrentIndex((prev) =>
				prev + 1 === banners.length ? 0 : prev + 1,
			);
		}, 5000);
	}, [banners.length]);

	useEffect(() => {
		resetTimer();
		return () => {
			if (timerRef.current) clearInterval(timerRef.current);
		};
	}, [resetTimer]);

	const paginate = (newDirection: number) => {
		setDirection(newDirection);
		if (newDirection === 1) {
			setCurrentIndex((prev) =>
				prev + 1 === banners.length ? 0 : prev + 1,
			);
		} else {
			setCurrentIndex((prev) =>
				prev === 0 ? banners.length - 1 : prev - 1,
			);
		}
		resetTimer();
	};

	const variants: Variants = {
		enter: (direction: number) => ({
			x: direction > 0 ? "20%" : "-20%", // Giảm khoảng cách bay để nhanh hơn
			opacity: 0,
		}),
		center: { zIndex: 1, x: 0, opacity: 1 },
		exit: (direction: number) => ({
			zIndex: 0,
			x: direction < 0 ? "20%" : "-20%",
			opacity: 0,
		}),
	};

	return (
		<div className="relative w-full max-w-5xl mt-3 mx-auto h-[320px] bg-white overflow-hidden group rounded-2xl shadow-sm border border-gray-100">
			{/* Slide Content */}
			<AnimatePresence initial={false} custom={direction} mode="wait">
				<motion.div
					key={currentIndex}
					custom={direction}
					variants={variants}
					initial="enter"
					animate="center"
					exit="exit"
					transition={{
						x: { type: "spring", stiffness: 400, damping: 35 }, // Tăng stiffness để cực nhanh
						opacity: { duration: 0.2 },
					}}
					className="absolute inset-0 flex items-center justify-between px-12"
				>
					<div className="z-10 bg-white p-8 shadow-lg rounded-xl max-w-[300px]">
						<h2 className="text-2xl font-bold text-gray-900 mb-2">
							{banners[currentIndex].title}
						</h2>
						<p className="text-sm text-gray-500 line-clamp-2">
							{banners[currentIndex].desc}
						</p>
					</div>
					<div className="flex-1 h-full flex items-center justify-end">
						<img
							src={banners[currentIndex].url}
							className="h-[70%] object-contain select-none"
							alt=""
						/>
					</div>
				</motion.div>
			</AnimatePresence>

			{/* Navigation - Nút Trắng */}
			<motion.button
				initial={{ opacity: 0, x: -10 }}
				whileInView={{ opacity: 1, x: 0 }}
				whileHover={{
					scale: 1.15,
					boxShadow: "0px 0px 20px rgba(59, 130, 246, 0.3)",
				}}
				whileTap={{ scale: 0.9 }}
				onClick={() => paginate(-1)}
				className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-3 bg-white rounded-full shadow-xl border border-gray-100 group/btn overflow-hidden"
			>
				{/* Hiệu ứng gợn sóng khi nhấn */}
				<motion.span
					initial={false}
					whileTap={{ scale: 4, opacity: 0 }}
					transition={{ duration: 0.4 }}
					className="absolute inset-0 bg-blue-100 rounded-full opacity-0 pointer-events-none"
				/>

				<motion.div
					className="relative z-10"
					whileTap={{
						x: -10,
						transition: { type: "spring", stiffness: 500 },
					}}
				>
					<ChevronLeft
						size={24}
						className="text-gray-800 group-hover/btn:text-blue-600 transition-colors"
					/>
				</motion.div>
			</motion.button>

			{/* Nút Next */}
			<motion.button
				initial={{ opacity: 0, x: 10 }}
				whileInView={{ opacity: 1, x: 0 }}
				whileHover={{
					scale: 1.15,
					boxShadow: "0px 0px 20px rgba(59, 130, 246, 0.3)",
				}}
				whileTap={{ scale: 0.9 }}
				onClick={() => paginate(1)}
				className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-3 bg-white rounded-full shadow-xl border border-gray-100 group/btn overflow-hidden"
			>
				{/* Hiệu ứng gợn sóng khi nhấn */}
				<motion.span
					initial={false}
					whileTap={{ scale: 4, opacity: 0 }}
					transition={{ duration: 0.4 }}
					className="absolute inset-0 bg-blue-100 rounded-full opacity-0 pointer-events-none"
				/>

				<motion.div
					className="relative z-10"
					whileTap={{
						x: 10,
						transition: { type: "spring", stiffness: 500 },
					}}
				>
					<ChevronRight
						size={24}
						className="text-gray-800 group-hover/btn:text-blue-600 transition-colors"
					/>
				</motion.div>
			</motion.button>

			{/* Pagination - Khoảng cách gần & Hiệu ứng Thanh trượt mượt */}
			<div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-gray-50/50 p-1.5 rounded-full backdrop-blur-sm">
				{banners.map((_, index) => (
					<div
						key={index}
						className="relative w-2 h-2 cursor-pointer"
						onClick={() => {
							setDirection(index > currentIndex ? 1 : -1);
							setCurrentIndex(index);
							resetTimer();
						}}
					>
						{/* Chấm nền */}
						<div className="absolute inset-0 rounded-full bg-gray-300" />

						{/* Chấm Active với hiệu ứng "Nở" cực nhanh */}
						{currentIndex === index && (
							<motion.div
								layoutId="active-pill"
								transition={{
									type: "spring",
									stiffness: 500,
									damping: 40,
								}}
								className="absolute inset-0 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.4)]"
							/>
						)}
					</div>
				))}
			</div>
		</div>
	);
};

export default BannerCarousel;

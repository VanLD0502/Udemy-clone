import React from "react";
import type { CourseData, QuizData } from "@/features/common/types/data";

const RecommendCard = ({ data }: { data: CourseData | QuizData }) => {
	const isQuiz = "questionCount" in data;

	return (
		<a
			href={isQuiz ? `/quiz/${data.id}` : `/course/${data.id}`}
			rel="noopener noreferrer"
			className="group flex flex-col w-full h-full cursor-pointer bg-white transition-all duration-300"
		>
			{/* 1. THUMBNAIL AREA */}
			<div className="relative aspect-video w-full overflow-hidden border border-slate-200 rounded-sm">
				<img
					src={data.thumbnailUrl}
					alt={data.title}
					className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
				/>
				{/* Overlay mờ khi hover (optional) */}
				<div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
			</div>

			{/* 2. CONTENT AREA */}
			<div className="flex flex-col py-2 space-y-1">
				{/* Title: Giới hạn 2 dòng như Udemy */}
				<h3 className="text-[15px] font-bold text-slate-900 leading-tight line-clamp-2 h-10 group-hover:text-pink-600">
					{data.title}
				</h3>

				{/* Author */}
				<p className="text-xs text-slate-500 truncate italic">
					{data.author}
				</p>

				{/* PHẦN HIỂN THỊ KHÁC BIỆT */}
				{isQuiz ? (
					<div className="flex items-center gap-2 mt-auto pt-1">
						<span className="px-2 py-0.5 bg-pink-50 text-pink-600 text-[10px] font-bold rounded uppercase tracking-wider border border-pink-100">
							Quiz
						</span>
						<span className="text-xs font-medium text-slate-600">
							{data.questionCount} câu hỏi •{" "}
							{data.durationMinutes} phút
						</span>
					</div>
				) : (
					<div className="flex flex-col space-y-1 mt-auto pt-1">
						{/* Rating */}
						<div className="flex items-center gap-1">
							<span className="text-sm font-bold text-amber-700">
								{(data as CourseData).rating}
							</span>
							<div className="flex text-amber-400 text-xs">
								{"★★★★★".split("").map((star, i) => (
									<span
										key={i}
										className={
											i <
											Math.floor(
												(data as CourseData).rating,
											)
												? "text-amber-400"
												: "text-slate-200"
										}
									>
										{star}
									</span>
								))}
							</div>
							<span className="text-[11px] text-slate-400">
								({(data as CourseData).reviewCount})
							</span>
						</div>

						{/* Price */}
						<div className="flex items-center gap-2">
							<span className="text-base font-bold text-slate-900">
								₫{data.price?.toLocaleString()}
							</span>
							{/* Giả lập giá cũ để giống Udemy */}
							<span className="text-sm text-slate-500 line-through opacity-70">
								₫
								{(data.price
									? data.price * 2
									: 0
								).toLocaleString()}
							</span>
						</div>
					</div>
				)}
			</div>
		</a>
	);
};

export default RecommendCard;

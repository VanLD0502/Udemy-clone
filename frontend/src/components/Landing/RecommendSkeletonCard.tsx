import React from "react";

const RecommendSkeletonCard = () => {
	return (
		<div className="flex flex-col gap-3 rounded-xl border p-4 shadow-sm h-full w-full">
			{/* 1. Thumbnail/Image Placeholder */}
			<div className="relative aspect-video w-full overflow-hidden rounded-lg bg-slate-200 animate-pulse">
				{/* Lớp phủ giả lập icon/ảnh ở giữa nếu muốn */}
				<div className="absolute inset-0 flex items-center justify-center">
					<div className="h-12 w-12 rounded-md bg-slate-300" />
				</div>
			</div>

			{/* 2. Title Placeholder (2 dòng) */}
			<div className="space-y-2 mt-2">
				<div className="h-4 w-full rounded bg-slate-200 animate-pulse" />
				<div className="h-4 w-2/3 rounded bg-slate-200 animate-pulse" />
			</div>

			{/* 3. Instructor/Subtitle Placeholder */}
			<div className="h-3 w-1/3 rounded bg-slate-100 animate-pulse mt-1" />

			{/* 4. Rating & Info Placeholder */}
			<div className="flex items-center gap-2 mt-2">
				<div className="h-3 w-10 rounded bg-slate-200 animate-pulse" />
				<div className="flex gap-1">
					{[1, 2, 3, 4, 5].map((i) => (
						<div
							key={i}
							className="h-3 w-3 rounded-full bg-slate-200 animate-pulse"
						/>
					))}
				</div>
				<div className="h-3 w-8 rounded bg-slate-100 animate-pulse" />
			</div>

			{/* 5. Price Placeholder */}
			<div className="flex items-end gap-2 mt-auto pt-4">
				<div className="h-6 w-24 rounded bg-slate-300 animate-pulse" />
				<div className="h-4 w-16 rounded bg-slate-100 animate-pulse" />
			</div>
		</div>
	);
};

export default RecommendSkeletonCard;

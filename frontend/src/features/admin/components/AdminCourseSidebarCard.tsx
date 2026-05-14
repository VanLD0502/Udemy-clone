import { getMediaUrl } from "@/shared/lib/mediaUtils";
import { ReviewHoverTarget } from "./ReviewHoverTarget";
import { useReviewStore } from "@/features/admin/store";

interface AdminCourseSidebarCardProps {
	onClickVideo: (url: string) => void;
	thumbnailUrl: string;
	promoVideoUrl: string;
	priceText: string;
	onTag: (label: string) => number | void;
}

const AdminCourseSidebarCard = ({
	onClickVideo,
	thumbnailUrl,
	promoVideoUrl,
	priceText,
	onTag,
}: AdminCourseSidebarCardProps) => {

	// Helper to handle thumbnail URL - assuming it might be a key or full URL
	const getFullThumbnailUrl = (url: string) => {
		if (!url)
			return "https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1200&q=80";
		
		return getMediaUrl("images", url);
	};

	return (
		<>
			{/* --- SECTION 1: PROMOTIONAL VIDEO BLOCK --- */}
			<div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800">
				<div
					className="relative aspect-video group cursor-pointer overflow-hidden rounded-t-xl"
					onClick={() => onClickVideo(promoVideoUrl)}
				>
					<img
						className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
						alt="Video Preview"
						src={getFullThumbnailUrl(thumbnailUrl)}
					/>

					{/* Dark Overlay */}
					<div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors duration-300" />

					{/* CUSTOM PLAY BUTTON UI WITH INTEGRATED + */}
					<div className="absolute inset-0 flex items-center justify-center">
						<div className="relative pointer-events-auto">
							<ReviewHoverTarget
								label="Video Promotion"
								onTag={onTag}
								className="flex items-center justify-center"
							>
								<div className="w-16 h-16 bg-white rounded-full shadow-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
									<svg
										viewBox="0 0 24 24"
										className="w-9 h-9 text-[#4d4d54] fill-current"
										style={{ transform: "translateX(2px)" }}
										xmlns="http://www.w3.org/2000/svg"
									>
										<path
											d="M18.89 10.513l-10.8-6.19a2.251 2.251 0 00-3.34 1.96v11.434a2.25 2.25 0 003.34 1.96l10.8-6.19a2.25 2.25 0 000-3.924z"
											strokeLinejoin="round"
											strokeLinecap="round"
										/>
									</svg>
								</div>
							</ReviewHoverTarget>
						</div>
					</div>

					{/* Preview Label */}
					<div className="absolute bottom-4 w-full text-center text-white font-bold text-base drop-shadow-md pointer-events-none">
						Preview this course
					</div>
				</div>
			</div>

			{/* --- SECTION 2: THUMBNAIL & PRICING BLOCK --- */}
			<div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800 pb-10">
				{/* Thumbnail Review Block */}
				<div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
					<h5 className="text-[10px] uppercase font-bold text-slate-400 mb-2 tracking-wider">Course Thumbnail</h5>
					<ReviewHoverTarget
						label="Thumbnail"
						onTag={onTag}
						className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800"
					>
						<img
							className="w-full h-full object-cover"
							alt="Thumbnail Review"
							src={getFullThumbnailUrl(thumbnailUrl)}
						/>
					</ReviewHoverTarget>
				</div>

				<div className="p-6">
					{/* Price Section */}
					<div className="flex items-end gap-3 mb-8">
						<ReviewHoverTarget
							label="Course Price"
							onTag={onTag}
						>
							<span className="text-3xl font-bold text-slate-900 dark:text-slate-100">
								{priceText}
							</span>
						</ReviewHoverTarget>
					</div>

					{/* Feature Includes */}
					<div className="space-y-4">
						<h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
							This course includes:
						</h4>
						<ul className="text-sm text-slate-600 dark:text-slate-400 space-y-3">
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									ondemand_video
								</span>
								<span>{Math.floor(Math.random() * 50 + 10)} hours on-demand video</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									description
								</span>
								<span>{Math.floor(Math.random() * 20 + 5)} articles</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									download
								</span>
								<span>{Math.floor(Math.random() * 30 + 5)} downloadable resources</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									all_inclusive
								</span>
								<span>Full lifetime access</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									smartphone
								</span>
								<span>Access on mobile and TV</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									emoji_events
								</span>
								<span>Certificate of completion</span>
							</li>
						</ul>
					</div>
				</div>
			</div>
		</>
	);
};

export default AdminCourseSidebarCard;

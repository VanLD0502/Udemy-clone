import type { CourseData } from "@/features/common/types/data";
import BaseRecommendCard from "./BaseCard";
const CourseRecommendCard = ({ data }: { data: CourseData }) => {
	return (
		<BaseRecommendCard data={data} href={`/course/${data.id}`}>
			<div className="flex flex-col space-y-1">
				{/* Rating */}
				<div className="flex items-center gap-1">
					<span className="text-sm font-bold text-amber-700">
						{data.rating}
					</span>
					<div className="flex text-amber-400 text-xs">
						{[1, 2, 3, 4, 5].map((star) => (
							<span
								key={star}
								className={
									star <= Math.floor(data.rating)
										? "text-amber-400"
										: "text-slate-200"
								}
							>
								★
							</span>
						))}
					</div>
					<span className="text-[11px] text-slate-400">
						({data.reviewCount})
					</span>
				</div>

				{/* Price */}
				<div className="flex items-center gap-2">
					<span className="text-base font-bold text-slate-900">
						₫{data.price?.toLocaleString()}
					</span>
					<span className="text-sm text-slate-500 line-through opacity-70">
						₫{(data.price * 2).toLocaleString()}
					</span>
				</div>
			</div>
		</BaseRecommendCard>
	);
};

export default CourseRecommendCard;

import type { BaseData } from "@/features/common/types/recommendProps";
import { Link } from "react-router";

interface BaseCardProps {
	data: BaseData;
	href: string;
	children: React.ReactNode; // Phần nội dung khác biệt sẽ render ở đây
}

const BaseRecommendCard = ({ data, href, children }: BaseCardProps) => {
	return (
		<Link
			to={href}
			target="_blank"
			rel="noopener noreferrer"
			className="group flex flex-col w-full h-full cursor-pointer bg-white transition-all duration-300"
		>
			{/* 1. THUMBNAIL AREA */}
			<div className="relative aspect-video w-full overflow-hidden border border-slate-200 rounded-sm">
				<img
					src={
						//if rỗng
						data.thumbnailUrl ||
						"https://haycafe.vn/wp-content/uploads/2022/06/hinh-anh-hoc-bai-nam-anime.jpg"
					}
					alt={data.title}
					className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
				/>
				<div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
			</div>

			{/* 2. CONTENT AREA */}
			<div className="flex flex-col py-2 space-y-1 h-full">
				<h3 className="text-[15px] font-bold text-slate-900 leading-tight line-clamp-2 h-10 group-hover:text-pink-600">
					{data.title}
				</h3>

				<p className="text-xs text-slate-500 truncate italic">
					{data.author}
				</p>

				{/* Slot dành cho các phần riêng biệt */}
				<div className="mt-auto pt-1">{children}</div>
			</div>
		</Link>
	);
};
export default BaseRecommendCard;

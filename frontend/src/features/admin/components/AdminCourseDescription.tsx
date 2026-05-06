import { ReviewHoverTarget } from "./ReviewHoverTarget";
import { useReviewStore } from "@/stores/useReviewStore";
import { Link } from "react-router-dom";
import { AlertCircle, ChevronRight, Globe, User } from "lucide-react";

interface AdminCourseDescriptionProps {
	title: string;
	subtitle: string;
	instructorName: string;
	lastUpdated: string;
	language: string;
	categoryName: string;
	subCategoryName: string;
	onTag: (label: string) => void;
}

export const AdminCourseDescription = ({
	title,
	subtitle,
	instructorName,
	lastUpdated,
	language,
	categoryName,
	subCategoryName,
	onTag,
}: AdminCourseDescriptionProps) => {

	return (
		<div className="bg-slate-900 text-white min-w-full px-4 md:px-8 xl:m-auto py-10">
			<div className="max-w-5xl mx-auto flex flex-col items-start gap-4 h-full relative z-10 w-full overflow-hidden shrink-0 break-words">
				
				{/* Breadcrumb Categories */}
				<ReviewHoverTarget label="Category Breadcrumb" onTag={onTag}>
					<div className="text-[#c0c4fc] font-bold text-[14px] flex flex-wrap gap-2 break-words max-h-12 w-full items-center">
						<Link to={"/"} className="hover:text-white transition-colors">Development</Link>
						<ChevronRight size={14} className="text-slate-500" />
						{categoryName ? (
							<>
								<Link to={"/"} className="hover:text-white transition-colors">{categoryName}</Link>
								{subCategoryName && (
									<>
										<ChevronRight size={14} className="text-slate-500" />
										<Link to={"/"} className="hover:text-white transition-colors">{subCategoryName}</Link>
									</>
								)}
							</>
						) : (
							<span className="text-slate-500">Uncategorized</span>
						)}
					</div>
				</ReviewHoverTarget>

				{/* Title */}
				<ReviewHoverTarget label="Course Title" onTag={onTag}>
					<h1 className="text-3xl font-extrabold font-display leading-[1.2] lg:text-4xl text-pretty break-words max-w-3xl">
						{title}
					</h1>
				</ReviewHoverTarget>

				{/* Subtitle */}
				<ReviewHoverTarget label="Course Subtitle" onTag={onTag}>
					<div className="text-lg w-full text-pretty max-w-3xl text-slate-300">
						{subtitle}
					</div>
				</ReviewHoverTarget>

				<div className="flex flex-wrap items-center gap-6 text-sm text-slate-200">
					<div className="flex items-center gap-2">
						<User size={18} />
						<span>
							Created by{" "}
							<a className="text-[#cec0fc] underline" href="#">
								{instructorName}
							</a>
						</span>
					</div>
					<div className="flex items-center gap-2">
						<AlertCircle size={18} />
						<span>Last updated {lastUpdated}</span>
					</div>
					<div className="flex items-center gap-2">
						<Globe size={18} />
						<span>{language}</span>
					</div>
				</div>
			</div>
		</div>
	);
};

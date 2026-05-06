import { Button } from "@/shared/components/ui/button";
import { useReviewStore } from "@/stores/useReviewStore";
import { ReviewStatus } from "@/services/adminService";
import { useState } from "react";
import { Plus } from "lucide-react";

interface ReviewHoverTargetProps {
	children: React.ReactNode;
	label: string;
	onTag: (label: string) => number | void;
	className?: string;
}

export const ReviewHoverTarget = ({
	children,
	label,
	onTag,
	className = "",
}: ReviewHoverTargetProps) => {
	const [isHovered, setIsHovered] = useState(false);
	const { reviewStatus, isLocked } = useReviewStore();

	const handleTagClick = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		onTag(label);
	};

	return (
		<div
			className={`relative group ${className}`}
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => setIsHovered(false)}
		>
			<div
				className={`transition-all duration-300 rounded-xl ${
					isHovered ? "ring-1 ring-primary shadow-[0_0_15px_-3px_rgba(59,130,246,0.3)]" : "ring-1 ring-transparent"
				}`}
			>
				{children}
			</div>

			{isHovered &&
				reviewStatus === ReviewStatus.Reviewing &&
				!isLocked && (
					<div className="absolute top-2 right-2 z-50">
						<Button
							size="icon"
							className="bg-primary hover:bg-primary/90 text-white shadow-lg w-7 h-7 rounded-full flex items-center justify-center animate-in fade-in zoom-in duration-200"
							onClick={handleTagClick}
							title="Add note"
						>
							<Plus size={16} strokeWidth={2.5} />
						</Button>
					</div>
				)}
		</div>
	);
};

import React from "react";
import { Badge } from "@/shared/components/ui/badge";
import { ChevronRight } from "lucide-react";
import { type StructuredFeedbackItem, type StructuredFeedback } from "@/stores/useReviewStore";

interface FeedbackSectionProps {
    title: string;
    items: StructuredFeedbackItem[];
    targetRoute?: string;
    onNavigate?: (route: string) => void;
}

const FeedbackSection = ({
	title,
	items,
	targetRoute,
	onNavigate,
}: FeedbackSectionProps) => {
	if (items.length === 0) return null;

	return (
		<div className="mb-6">
			<div className="flex items-center justify-between mb-3 border-b border-slate-200 dark:border-slate-800 pb-2">
				<h4 className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
					{title}
					<Badge variant="secondary" className="text-xs">
						{items.length} issue{items.length > 1 ? "s" : ""}
					</Badge>
				</h4>
				{onNavigate && targetRoute && (
                    <button
                        onClick={() => onNavigate(targetRoute)}
                        className="text-xs font-semibold text-primary hover:text-primary-dark flex items-center transition-colors px-2 py-1 rounded-md hover:bg-primary/5"
                    >
                        Fix issues <ChevronRight size={14} className="ml-0.5" />
                    </button>
                )}
			</div>
			<div className="space-y-3">
				{items.map((item, i) => (
					<div
						key={i}
						className="bg-white dark:bg-slate-900 border border-red-100/50 dark:border-red-900/30 p-3 rounded-lg flex flex-col gap-1.5 relative shadow-sm hover:shadow transition-shadow"
					>
						<div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 rounded-l-lg" />
						<div className="font-bold text-xs text-red-600 dark:text-red-400 uppercase tracking-tight">
							{item.title}
						</div>
						<div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
							{item.content || <span className="italic text-slate-400 text-xs">No detailed feedback provided.</span>}
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

interface ReviewFeedbackDisplayProps {
    structured: StructuredFeedback;
    onNavigate?: (route: string) => void;
}

export const ReviewFeedbackDisplay = ({ structured, onNavigate }: ReviewFeedbackDisplayProps) => {
    return (
        <div className="space-y-2 pb-6">
            <FeedbackSection
                title="📝 Basic Info"
                items={structured.basicInfo}
                targetRoute="basic-info"
                onNavigate={onNavigate}
            />
            <FeedbackSection
                title="🎯 Intended Learners"
                items={structured.intendedLearners}
                targetRoute="intended-learners"
                onNavigate={onNavigate}
            />
            <FeedbackSection
                title="📚 Curriculum (Lectures & Quizzes)"
                items={structured.curriculum}
                targetRoute="curriculum"
                onNavigate={onNavigate}
            />
            <FeedbackSection
                title="💲 Pricing"
                items={structured.pricing}
                targetRoute="pricing"
                onNavigate={onNavigate}
            />
        </div>
    );
};

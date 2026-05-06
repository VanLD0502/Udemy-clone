import React from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/shared/components/ui/dialog";
import {
	useReviewStore,
	parseStructuredFeedback,
} from "@/stores/useReviewStore";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { ReviewFeedbackDisplay } from "@/shared/components/utils/ReviewFeedbackDisplay";

interface ReviewPreviewModalProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export const ReviewPreviewModal = ({
	isOpen,
	onOpenChange,
}: ReviewPreviewModalProps) => {
	const { notes } = useReviewStore();

	const structured = parseStructuredFeedback(notes);
	const hasErrors =
		structured.basicInfo.length > 0 ||
		structured.pricing.length > 0 ||
		structured.curriculum.length > 0 ||
		structured.intendedLearners.length > 0;

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-3xl sm:max-w-[800px] h-[80vh] flex flex-col bg-white dark:bg-slate-950">
				<DialogHeader>
					<DialogTitle className="text-xl text-slate-900 dark:text-white">
						Review Feedback Preview
					</DialogTitle>
					<DialogDescription className="text-slate-500 dark:text-slate-400">
						This is how the instructor will see your feedback
						organized into actionable categories.
					</DialogDescription>
				</DialogHeader>

				<ScrollArea className="flex-1 mt-4 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-md border border-slate-200 dark:border-slate-800">
					{!hasErrors ? (
						<div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2 py-10">
							<div className="text-4xl">🎉</div>
							<p>No feedback issues added yet.</p>
						</div>
					) : (
						<ReviewFeedbackDisplay structured={structured} />
					)}
				</ScrollArea>
			</DialogContent>
		</Dialog>
	);
};

import React from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/shared/components/ui/dialog";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Badge } from "@/shared/components/ui/badge";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
	parseStructuredFeedback,
	type StructuredFeedbackItem,
	type StructuredFeedback,
	type FeedbackNote,
    type FullFeedbackData
} from "@/stores/useReviewStore";

interface InstructorFeedbackModalProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	feedbackJson: string;
}

import { ReviewFeedbackDisplay } from "@/shared/components/utils/ReviewFeedbackDisplay";

export const InstructorFeedbackModal = ({
	isOpen,
	onOpenChange,
	feedbackJson,
}: InstructorFeedbackModalProps) => {
	const navigate = useNavigate();
	const { courseId } = useParams();

	let structured: StructuredFeedback = {
		basicInfo: [],
		pricing: [],
		curriculum: [],
		intendedLearners: [],
	};

	let adminFinalMessage = "";

	try {
        const trimmed = feedbackJson.trim();
		if (trimmed.startsWith("[")) {
			// Modern Array-based feedback (Notes only)
			const notes = JSON.parse(trimmed) as FeedbackNote[];
			structured = parseStructuredFeedback(notes);
		} else if (trimmed.startsWith("{")) {
			// Full structure (Notes + Additional Message)
			const fullData = JSON.parse(trimmed) as FullFeedbackData;
			structured = parseStructuredFeedback(fullData.notes || []);
            adminFinalMessage = fullData.additionalMessage || "";
		} else {
			// Fallback for raw string feedback
			structured.basicInfo.push({
				tag: "@General",
				title: "General Feedback",
				content: feedbackJson,
			});
		}
	} catch (e) {
		console.error("Failed to parse feedback json", e);
	}

	const hasErrors =
		structured.basicInfo.length > 0 ||
		structured.pricing.length > 0 ||
		structured.curriculum.length > 0 ||
		structured.intendedLearners.length > 0;

	const handleNavigate = (route: string) => {
		onOpenChange(false);
		navigate(`/instructor/courses/${courseId}/manage/${route}`);
	};

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-3xl sm:max-w-[800px] h-[80vh] flex flex-col bg-white dark:bg-slate-950 p-0 overflow-hidden">
				<div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-red-50/50 dark:bg-red-950/20">
					<DialogHeader>
						<DialogTitle className="text-xl text-red-700 dark:text-red-400 flex items-center gap-2">
							Course Review Feedback
						</DialogTitle>
						<DialogDescription className="text-slate-600 dark:text-slate-400 mt-2">
							Your course needs some adjustments before it can be
							approved. Please review the feedback below and fix
							the issues in the corresponding sections.
						</DialogDescription>
					</DialogHeader>
				</div>

				<ScrollArea className="flex-1 bg-slate-50 dark:bg-slate-900/50 p-6">
					{adminFinalMessage && (
                        <div className="mb-8 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                                <span className="bg-primary/10 text-primary p-1 rounded">✉️</span>
                                Message from Reviewer
                            </h4>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed italic">
                                "{adminFinalMessage}"
                            </p>
                        </div>
                    )}

                    {!hasErrors ? (
						<div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2 py-10">
							<div className="text-3xl">📝</div>
							<p className="whitespace-pre-wrap text-center max-w-lg leading-relaxed">
								{!adminFinalMessage && (feedbackJson || "No specific feedback issues found.")}
							</p>
						</div>
					) : (
						<ReviewFeedbackDisplay structured={structured} onNavigate={handleNavigate} />
					)}
				</ScrollArea>
			</DialogContent>
		</Dialog>
	);
};

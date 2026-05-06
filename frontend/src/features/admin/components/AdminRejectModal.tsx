import React, { useState, useEffect } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Loader2, AlertCircle } from "lucide-react";
import { 
    useReviewStore, 
    parseStructuredFeedback, 
    type FullFeedbackData 
} from "@/stores/useReviewStore";
import { Textarea } from "@/shared/components/ui/textarea";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { ReviewFeedbackDisplay } from "@/shared/components/utils/ReviewFeedbackDisplay";

interface AdminRejectModalProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	onConfirmReject: (feedback: string) => Promise<void>;
}


export const AdminRejectModal = ({
	isOpen,
	onOpenChange,
	onConfirmReject,
}: AdminRejectModalProps) => {
	const { notes } = useReviewStore();
	const [isLoading, setIsLoading] = useState(false);
	const [additionalMessage, setAdditionalMessage] = useState("");

    const structured = parseStructuredFeedback(notes);
	const hasIssues =
		structured.basicInfo.length > 0 ||
		structured.pricing.length > 0 ||
		structured.curriculum.length > 0 ||
		structured.intendedLearners.length > 0;

	const handleConfirm = async () => {
		setIsLoading(true);
		try {
            const feedbackData: FullFeedbackData = {
                notes: notes,
                additionalMessage: additionalMessage.trim() || undefined
            };

            const jsonFeedback = JSON.stringify(feedbackData);
            
			await onConfirmReject(jsonFeedback);
			onOpenChange(false);
		} catch (error) {
            console.error("Failed to reject course:", error);
        } finally {
			setIsLoading(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-3xl sm:max-w-[800px] max-h-[90vh] h-[85vh] !flex !flex-col bg-white dark:bg-slate-950 p-0 overflow-hidden">
				<DialogHeader className="p-6 pb-2 shrink-0">
					<div className="flex items-center gap-2 text-rose-600 mb-1">
						<AlertCircle size={20} />
						<DialogTitle className="text-xl">Reject Course & Send Feedback</DialogTitle>
					</div>
					<DialogDescription>
						Please review the issues identified during the review process. This feedback will be sent to the instructor.
					</DialogDescription>
				</DialogHeader>
				
				<ScrollArea className="flex-1 px-6 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
                    <div className="py-6">
                        {!hasIssues ? (
                            <div className="flex flex-col items-center justify-center py-10 text-slate-500 text-center">
                                <p className="font-semibold text-slate-700 dark:text-slate-300">No specific issues noted.</p>
                                <p className="text-sm">Please provide a general reason for rejection below.</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                            <ReviewFeedbackDisplay structured={structured} />
                            </div>
                        )}

                        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
                            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-3">
                                Final Message to Instructor
                            </h4>
                            <Textarea
                                placeholder="Add a concluding summary or general guidelines for the instructor..."
                                className="min-h-[120px] bg-white dark:bg-slate-900 text-base"
                                value={additionalMessage}
                                onChange={(e) => setAdditionalMessage(e.target.value)}
                            />
                        </div>
                    </div>
				</ScrollArea>

				<div className="p-6 pt-4 flex flex-col-reverse sm:flex-row justify-end items-center gap-3 shrink-0">
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isLoading}
						className="w-full sm:w-auto"
					>
						Cancel
					</Button>
					<Button
						onClick={handleConfirm}
						disabled={isLoading || (!hasIssues && !additionalMessage.trim())}
						className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700 text-white shadow-sm font-semibold"
					>
						{isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
						Reject & Send Feedback
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

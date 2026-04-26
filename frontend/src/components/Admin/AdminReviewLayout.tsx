import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import AdminReviewHeader from "./AdminReviewHeader";
import { AdminSessionLockModal } from "./AdminSessionLockModal";
import { Loader2 } from "lucide-react";
import { adminService, ReviewStatus, type CourseReviewSession } from "@/services/adminService";
import { toast } from "sonner";
import { reviewNotificationService } from "@/services/reviewNotificationService";
import { useAuthStore } from "@/stores/useAuthStore";
import { useReviewStore } from "@/stores/useReviewStore";

const AdminReviewLayout = () => {
	const { courseId } = useParams();
	const [isCheckingSession, setIsCheckingSession] = useState(true);
	const [session, setSession] = useState<CourseReviewSession | null>(null);
	const { accessToken } = useAuthStore();
	const { setReviewStatus, setIsLocked } = useReviewStore();

	useEffect(() => {
		const checkSession = async () => {
			if (!courseId) return;
			setIsCheckingSession(true);
			try {
				const data = await adminService.getReviewSession(Number(courseId));
				setSession(data);

				// Sync with store
				// If status is missing but isReviewing is true, infer status as Reviewing
				const effectiveStatus =
					data.status ||
					(data.isReviewing ? ReviewStatus.Reviewing : null);
				setReviewStatus(effectiveStatus);
				setIsLocked(data.isReviewing && !data.isCurrentAdminReviewer);
			} catch (error) {
				console.error(error);
				toast.error("Không kiểm tra được trạng thái review.");
			} finally {
				setIsCheckingSession(false);
			}
		};

		checkSession();
	}, [courseId]);


	const isLockedByOther =
		Boolean(session?.isReviewing) && !session?.isCurrentAdminReviewer;

	if (isCheckingSession) {
		return (
			<div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
				<Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
				<p className="text-slate-500 font-medium animate-pulse">Checking review session access...</p>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-display text-slate-900 dark:text-slate-100 flex flex-col">
			<AdminSessionLockModal
				isOpen={isLockedByOther}
				courseId={Number(courseId || 0)}
				reviewingAdminName={session?.reviewingAdminName}
				reviewingAdminProfileUrl={session?.reviewingAdminProfileUrl}
			/>

			{/* Admin Header */}
			<AdminReviewHeader />

			{/* Main Content Area */}
			<main className="flex-1 overflow-auto">
				<Outlet />
			</main>
		</div>
	);
};

export default AdminReviewLayout;

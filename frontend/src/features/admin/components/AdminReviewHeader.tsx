import React, { useState } from "react";
import { NavLink, useParams, useNavigate } from "react-router-dom";
import { Check, X, Info, ListOrdered } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import AdminDropdown from "./AdminDropdown";
import { useAuthStore } from "@/stores/useAuthStore";
import api from "@/lib/axios";
import { toast } from "sonner";
import { ConfirmDialog } from "@/shared/components/ui/confirm-dialog";
import { AdminRejectModal } from "./AdminRejectModal";
import { useReviewStore } from "@/stores/useReviewStore";
import { ReviewStatus } from "@/services/adminService";
const AdminReviewHeader = () => {
	const { courseId } = useParams();
	const navigate = useNavigate();
	const { user } = useAuthStore();
	const { clearNotes, reviewStatus, isLocked } = useReviewStore();

	const [isLoading, setIsLoading] = useState(false);
	const [isAcceptDialogOpen, setIsAcceptDialogOpen] = useState(false);
	const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

	const handleAccept = async () => {
		setIsLoading(true);
		try {
			await api.patch(`/courses/${courseId}/accept`);
			toast.success("Course accepted successfully");
			setIsAcceptDialogOpen(false);
			navigate("/admin/courses");
		} catch (error) {
			console.error(error);
			toast.error("Failed to accept course");
		} finally {
			setIsLoading(false);
		}
	};

	const handleConfirmReject = async (feedback: string) => {
		setIsLoading(true);
		try {
			await api.patch(`/courses/${courseId}/reject`, { feedback });
			toast.success("Course rejected, feedback sent to instructor.");
			clearNotes(); // Clear local notes on success
			navigate("/admin/courses");
		} catch (error) {
			console.error(error);
			toast.error("Failed to reject course");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<header className="sticky top-0 z-40 w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between px-6 h-16">
			{/* Left Side: Navigation Tabs */}
			<div className="flex items-center h-full gap-2">
				<NavLink
					to={`/admin/course/${courseId}/review/detail`}
					className={({ isActive }) => `
                        flex items-center gap-2 h-full px-4 font-medium transition-colors border-b-2
                        ${
							isActive
								? "border-primary text-primary"
								: "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
						}
                    `}
				>
					<Info size={18} />
					<span>Detail</span>
				</NavLink>

				<NavLink
					to={`/admin/course/${courseId}/review/curriculum`}
					className={({ isActive }) => `
                        flex items-center gap-2 h-full px-4 font-medium transition-colors border-b-2
                        ${
							isActive
								? "border-primary text-primary"
								: "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
						}
                    `}
				>
					<ListOrdered size={18} />
					<span>Curriculum</span>
				</NavLink>
			</div>

			{/* Right Side: Actions and Admin Dropdown */}
			<div className="flex items-center gap-4">
				{reviewStatus === ReviewStatus.Reviewing && !isLocked ? (
					<div className="flex gap-2 mr-2">
						<Button
							variant="outline"
							className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/30 dark:hover:bg-red-900/10"
							onClick={() => setIsRejectModalOpen(true)}
							disabled={isLoading}
						>
							<X size={16} />
							<span className="ml-1.5 hidden md:inline">
								Reject
							</span>
						</Button>
						<Button
							className="bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20"
							onClick={() => setIsAcceptDialogOpen(true)}
							disabled={isLoading}
						>
							<Check size={16} />
							<span className="ml-1.5 hidden md:inline">
								Accept
							</span>
						</Button>
					</div>
				) : (
					reviewStatus &&
					reviewStatus !== ReviewStatus.Reviewing && (
						<div className="mr-2">
							{reviewStatus === ReviewStatus.Accepted ? (
								<div className="px-4 py-1.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full text-sm font-bold flex items-center gap-2 border border-emerald-200 dark:border-emerald-800 animate-in fade-in zoom-in duration-300">
									<Check size={16} />
									<span>Accepted</span>
								</div>
							) : (
								<div className="px-4 py-1.5 bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 rounded-full text-sm font-bold flex items-center gap-2 border border-rose-200 dark:border-rose-800 animate-in fade-in zoom-in duration-300">
									<X size={16} />
									<span>Rejected</span>
								</div>
							)}
						</div>
					)
				)}

				<AdminDropdown user={user || ({} as any)} />
			</div>

			<ConfirmDialog
				isOpen={isAcceptDialogOpen}
				onOpenChange={setIsAcceptDialogOpen}
				title="Accept Course"
				description="Are you sure you want to accept this course? It will become publicly available."
				onConfirm={handleAccept}
				isLoading={isLoading}
				confirmText="Accept"
				variant="default"
			/>

			<AdminRejectModal
				isOpen={isRejectModalOpen}
				onOpenChange={setIsRejectModalOpen}
				onConfirmReject={handleConfirmReject}
			/>
		</header>
	);
};

export default AdminReviewHeader;

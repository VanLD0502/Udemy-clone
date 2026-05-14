import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	ChevronLeft,
	ChevronRight,
	Eye,
	Filter,
	Inbox,
	Pencil,
	Search,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/shared/components/ui/confirm-dialog";
import CustomPagination from "@/shared/components/utils/CustomPagination";
import { StatusBadge, STATUS_LABELS } from "@/shared/components/utils/StatusBadge";
import {
	adminService,
	type AdminCourseListParams,
	CourseStatus,
} from "@/features/admin";
import api from "@/shared/lib/axios";
import LoadingScreen from "@/shared/components/LoadingScreen";

// Types
export interface CourseListItem {
	id: number;
	title: string;
	instructorName: string;
	createdAt: string;
	status: CourseStatus;
	isReviewing?: boolean;
	reviewingAdminName?: string;
}

const AdminCourseApprovals = () => {
	const navigate = useNavigate();

	const [statusFilter, setStatusFilter] = useState<CourseStatus | "">(
		CourseStatus.PendingReview,
	);
	const [searchInput, setSearchInput] = useState("");
	const [searchTerm, setSearchTerm] = useState("");
	const [courses, setCourses] = useState<CourseListItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [totalCount, setTotalCount] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [selectedCourse, setSelectedCourse] = useState<CourseListItem | null>(
		null,
	);
	const [isOpenReviewDialog, setIsOpenReviewDialog] = useState(false);
	const [isStartingReview, setIsStartingReview] = useState(false);
	const pageSize = 10;

	const fetchCourses = useCallback(async () => {
		setLoading(true);
		try {
			const res = await api.get("/admin/courses", {
				params: {
					page: currentPage,
					pageSize,
					status: statusFilter || undefined,
					searchTerm: searchTerm || undefined,
					isReviewing: false,
				},
			});
			const items = (res.data ?? []).map((c: any) => ({
				id: c.id,
				title: c.title,
				instructorName: c.instructorName || `ID: ${c.instructorId}`,
				createdAt: new Date(c.createdAt).toLocaleDateString(),
				status: c.status as CourseStatus,
				isReviewing: Boolean(c.isReviewing),
				reviewingAdminName: c.reviewingAdminName,
			}));
			setCourses(items);
			setTotalCount(Array.isArray(res.data) ? res.data.length : 0);
		} catch (error) {
			console.log(error);
			toast.error("Could not load course submissions");
		} finally {
			setLoading(false);
		}
	}, [currentPage, pageSize, searchTerm, statusFilter]);

	useEffect(() => {
		fetchCourses();
	}, [fetchCourses]);

	const handleSubmitSearch = () => {
		setCurrentPage(1);
		setSearchTerm(searchInput);
	};

	const handleAction = (course: CourseListItem) => {
		if (
			course.status === CourseStatus.Accepted ||
			course.status === CourseStatus.Rejected ||
			course.isReviewing
		) {
			// View mode: No session creation
			window.open(`/admin/course/${course.id}/review`, "_blank");
		} else {
			// Review mode: Needs confirm + session creation
			setSelectedCourse(course);
			setIsOpenReviewDialog(true);
		}
	};

	const handleConfirmStartReview = async () => {
		if (!selectedCourse) return;
		setIsStartingReview(true);
		try {
			// Only call startReviewSession if it's not currently being reviewed and is Pending
			if (
				!selectedCourse.isReviewing &&
				selectedCourse.status === CourseStatus.PendingReview
			) {
				await adminService.startReviewSession(selectedCourse.id);
			}
			window.open(`/admin/course/${selectedCourse.id}/review`, "_blank");
		} catch (error) {
			console.log(error);
			toast.error("Failed to initialize review session");
		} finally {
			setIsStartingReview(false);
			setIsOpenReviewDialog(false);
		}
	};

	const totalPages = Math.ceil(totalCount / pageSize);

	return (
		<>
			<div className="flex flex-col sm:flex-row gap-4 mb-6">
				<div className="relative max-w-sm flex-1 flex items-center">
					<div className="relative flex-1 flex items-center">
						<div className="absolute left-3 inset-y-0 flex items-center pointer-events-none">
							<Search className="text-slate-400" size={18} />
						</div>
						<input
							className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
							placeholder="Search title, instructor..."
							value={searchInput}
							onChange={(e) => setSearchInput(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter") handleSubmitSearch();
							}}
						/>
					</div>
					<button
						onClick={handleSubmitSearch}
						className="ml-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors shadow-sm whitespace-nowrap"
					>
						Search
					</button>
				</div>

				<div className="relative flex items-center">
					<Filter
						className="absolute left-3 text-slate-400 pointer-events-none"
						size={16}
					/>
					<select
						className="appearance-none pl-11 pr-10 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all cursor-pointer min-w-[160px]"
						value={statusFilter}
						onChange={(e) => {
							setStatusFilter(
								e.target.value as CourseStatus | "",
							);
							setCurrentPage(1);
						}}
					>
						<option value="">All Statuses</option>
						{Object.values(CourseStatus).map((status) => (
							<option key={status} value={status}>
								{STATUS_LABELS[status]}
							</option>
						))}
					</select>
				</div>
			</div>

			<div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full text-left border-collapse">
						<thead>
							<tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									Course ID
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									Title
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									Instructor
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									Submission Date
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									Status
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider text-right">
									Actions
								</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
							{loading ? (
								<tr>
									<td
										colSpan={6}
										className="px-6 py-12 text-center text-slate-400"
									>
										<LoadingScreen fullScreen={false} />
									</td>
								</tr>
							) : courses.length === 0 ? (
								<tr>
									<td
										colSpan={6}
										className="px-6 py-12 text-center text-slate-400"
									>
										<div className="flex flex-col items-center gap-2">
											<Inbox size={40} />
											<span>No submissions found</span>
										</div>
									</td>
								</tr>
							) : (
								courses.map((item) => (
									<tr
										key={item.id}
										className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
									>
										<td className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">
											#{item.id}
										</td>
										<td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
											{item.title}
										</td>
										<td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
											{item.instructorName}
										</td>
										<td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
											{item.createdAt}
										</td>
										<td className="px-6 py-4">
											{item.isReviewing ? (
												<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300">
													Reviewing
												</span>
											) : (
												<StatusBadge
													status={item.status}
												/>
											)}
										</td>
										<td className="px-6 py-4">
											<div className="flex justify-end gap-2">
												{item.status ===
												CourseStatus.PendingReview &&
												!item.isReviewing ? (
													<button
														onClick={() =>
															handleAction(item)
														}
														className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
														title="Start Review"
													>
														<Pencil size={18} />
													</button>
												) : (
													<button
														onClick={() =>
															handleAction(item)
														}
														className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
														title={
															item.isReviewing
																? "Being Reviewed - View Only"
																: "View Review"
														}
													>
														<Eye size={18} />
													</button>
												)}
											</div>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>

				<div className="flex items-center justify-center px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800">
					<CustomPagination
						currentPage={currentPage}
						totalPages={totalPages}
						onChange={(p) => setCurrentPage(p)}
					/>
				</div>
			</div>
			<ConfirmDialog
				isOpen={isOpenReviewDialog}
				onOpenChange={setIsOpenReviewDialog}
				title="Review Course"
				description="Ban co muon review khoa hoc nay khong?"
				onConfirm={handleConfirmStartReview}
				confirmText="Review"
				cancelText="Cancel"
				isLoading={isStartingReview}
			/>
		</>
	);
};

export default AdminCourseApprovals;

import { Eye, Filter, Inbox, Pencil, Search } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDialog } from "@/shared/components/ui/confirm-dialog";
import CustomPagination from "@/shared/components/utils/CustomPagination";
import { ReviewStatus } from "@/features/admin";
import { ReviewStatusBadge, REVIEW_STATUS_LABELS } from "@/shared/components/utils/StatusBadge";
import api from "@/shared/lib/axios";
import { useCallback, useEffect, useState } from "react";
import LoadingScreen from "@/shared/components/LoadingScreen";

// Types
export interface ReviewListItem {
	id: number;
	courseId: number;
	courseTitle: string;
	instructorId: number;
	instructorName: string;
	createdAt: string;
	status: ReviewStatus;
	reviewerId: number;
	reviewerFullName: string;
}

const AdminCourseReviewing = () => {
	const navigate = useNavigate();

	const [statusFilter, setStatusFilter] = useState<ReviewStatus | "">(
		ReviewStatus.Reviewing,
	);
	const [searchInput, setSearchInput] = useState("");
	const [searchTerm, setSearchTerm] = useState("");
	const [reviews, setReviews] = useState<ReviewListItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [totalCount, setTotalCount] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);

	const pageSize = 10;

	// ✅ FETCH DATA ĐÚNG STRUCTURE
	const fetchCourses = useCallback(async () => {
		setLoading(true);
		try {
			const res = await api.get("/admin/courses/reviewing", {
				params: {
					page: currentPage,
					pageSize,
					status: statusFilter || undefined,
					searchTerm: searchTerm || undefined,
				},
			});

			setReviews(res.data);
		} catch (err) {
			console.log(err);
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

	// ✅ HANDLE REVIEW
	const handleAction = (item: ReviewListItem) => {
		navigate(`/admin/course/${item.courseId}/review`);
	};

	const totalPages = Math.ceil(totalCount / pageSize);

	return (
		<>
			{/* SEARCH + FILTER */}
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
								e.target.value as ReviewStatus | "",
							);
							setCurrentPage(1);
						}}
					>
						<option value="">All Statuses</option>
						{Object.values(ReviewStatus).map((s) => (
							<option key={s} value={s}>
								{REVIEW_STATUS_LABELS[s]}
							</option>
						))}
					</select>
				</div>
			</div>

			{/* TABLE */}
			<div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full text-left border-collapse">
						<thead>
							<tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									ID
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									Course
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									Reviewer
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									Date
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
									Status
								</th>
								<th className="px-6 py-4 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider text-right">
									Action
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
							) : reviews.length === 0 ? (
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
								reviews.map((item) => (
									<tr
										key={item.id}
										className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
									>
										<td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
											#{item.id}
										</td>
										<td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
											<NavLink
												to={`#`}
												className="text-blue-600 hover:text-blue-700 underline decoration-blue-500/50 hover:decoration-blue-500 transition-all"
											>
												{item.courseTitle}
											</NavLink>
										</td>

										<td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
											<NavLink
												to={`#`}
												className="text-blue-600 hover:text-blue-700 underline decoration-blue-500/50 hover:decoration-blue-500 transition-all"
											>
												{item.reviewerFullName}
											</NavLink>
										</td>

										<td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
											{item.createdAt}
										</td>

										<td className="px-6 py-4 text-sm">
											<ReviewStatusBadge status={item.status} />
										</td>

										<td className="px-6 py-4 text-right">
											<div className="flex justify-end gap-2">
												{item.status ===
												ReviewStatus.Reviewing ? (
													<button
														onClick={() =>
															handleAction(item)
														}
														className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
														title="Edit Review"
													>
														<Pencil size={18} />
													</button>
												) : (
													<button
														onClick={() =>
															handleAction(item)
														}
														className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
														title="View Review"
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
		</>
	);
};
export default AdminCourseReviewing;

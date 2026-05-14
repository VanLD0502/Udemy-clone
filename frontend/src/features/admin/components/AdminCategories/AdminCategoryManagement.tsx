import React, { useState, useEffect, useMemo } from "react";
import {
	Search,
	Plus,
	ChevronDown,
	ChevronRight,
	Edit2,
	Trash2,
	CheckCircle,
	Image as ImageIcon,
	FolderOpen,
	Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { categoryService } from "@/features/common";
import type { AdminCategory } from "@/features/common/types/category";
import { toast } from "sonner";
import CategoryModal from "./CategoryModal";

const AdminCategoryManagement = () => {
	const [allCategories, setAllCategories] = useState<AdminCategory[]>([]);
	const [currentPage, setCurrentPage] = useState(1);
	const [isActiveFilter, setIsActiveFilter] = useState<boolean>(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
	const [isLoading, setIsLoading] = useState(false);
	const pageSize = 8;

	// Modal state
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedCategory, setSelectedCategory] = useState<AdminCategory | null>(null);
	const [defaultParentId, setDefaultParentId] = useState<number | null>(null);

	const fetchAllCategories = async () => {
		setIsLoading(true);
		try {
			// Fetch a large number to handle all in FE
			const data = await categoryService.fetchAdminCategories(1, 1000, isActiveFilter);
			setAllCategories(data.items);
		} catch (error) {
			toast.error("Không thể tải danh sách danh mục");
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchAllCategories();
	}, [isActiveFilter]);

	// Logic Search & Filter tại Frontend
	const filteredCategories = useMemo(() => {
		if (!searchTerm) return allCategories;

		const lowerSearch = searchTerm.toLowerCase();
		return allCategories.filter((cat) => {
			const catMatch = cat.name.toLowerCase().includes(lowerSearch);
			const subMatch = cat.subCategories?.some((sub) =>
				sub.name.toLowerCase().includes(lowerSearch),
			);
			// Nếu sub khớp, thì hiện ông Cat luôn
			return catMatch || subMatch;
		});
	}, [allCategories, searchTerm]);

	// Phân trang tại Frontend
	const totalCount = filteredCategories.length;
	const paginatedCategories = useMemo(() => {
		const start = (currentPage - 1) * pageSize;
		return filteredCategories.slice(start, start + pageSize);
	}, [filteredCategories, currentPage]);

	// Luôn mở rộng Category nếu đang search để thấy Sub
	useEffect(() => {
		if (searchTerm) {
			const matchIds = filteredCategories.map(c => Number(c.id));
			setExpandedRows(new Set(matchIds));
		}
	}, [searchTerm, filteredCategories]);

	const toggleRow = (id: number) => {
		const newExpandedRows = new Set(expandedRows);
		if (newExpandedRows.has(id)) {
			newExpandedRows.delete(id);
		} else {
			newExpandedRows.add(id);
		}
		setExpandedRows(newExpandedRows);
	};

	const handleAccept = async (id: number) => {
		try {
			await categoryService.acceptCategory(id);
			toast.success("Duyệt danh mục thành công");
			fetchAllCategories();
		} catch (error) {
			toast.error("Không thể duyệt danh mục");
		}
	};

	const handleRemove = async (id: number) => {
		if (!window.confirm("Bạn có chắc chắn muốn xóa danh mục nháp này?")) return;
		try {
			await categoryService.removeCategory(id);
			toast.success("Đã xóa danh mục nháp");
			fetchAllCategories();
		} catch (error) {
			toast.error("Không thể xóa danh mục");
		}
	};

	const openCreateModal = (parentId: number | null = null) => {
		setSelectedCategory(null);
		setDefaultParentId(parentId);
		setIsModalOpen(true);
	};

	const openEditModal = (cat: AdminCategory) => {
		setSelectedCategory(cat);
		setDefaultParentId(null);
		setIsModalOpen(true);
	};

	return (
		<div className="p-4 max-w-7xl mx-auto space-y-4">
			{/* Header Area - Smaller text */}
			<div className="text-center mb-6">
				<h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
					Danh mục sản phẩm
				</h1>
			</div>

			{/* Controls Area - Smaller padding & smaller inputs */}
			<div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white/50 dark:bg-slate-900/50 backdrop-blur-md p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
				<div className="relative w-full md:w-80 flex items-center">
					<div className="absolute left-3 flex items-center pointer-events-none">
						<Search className="text-slate-400 size-4" />
					</div>
					<input
						type="text"
						placeholder="Tìm tên category hoặc sub..."
						className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
						value={searchTerm}
						onChange={(e) => {
							setSearchTerm(e.target.value);
							setCurrentPage(1);
						}}
					/>
				</div>

				<div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
					<button
						onClick={() => {
							setIsActiveFilter(true);
							setCurrentPage(1);
						}}
						className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${isActiveFilter ? "bg-white dark:bg-slate-700 shadow-sm text-primary" : "text-slate-500 hover:text-slate-700"}`}
					>
						<CheckCircle className="inline-block size-3.5 mr-1" />
						Đã công khai
					</button>
					<button
						onClick={() => {
							setIsActiveFilter(false);
							setCurrentPage(1);
						}}
						className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${!isActiveFilter ? "bg-white dark:bg-slate-700 shadow-sm text-amber-500" : "text-slate-500 hover:text-slate-700"}`}
					>
						<Clock className="inline-block size-3.5 mr-1" />
						Đang chờ chờ duyệt
					</button>
				</div>

				<button
					className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary/90 transition-all shadow-md shadow-primary/20 active:scale-95"
					onClick={() => openCreateModal(null)}
				>
					<Plus size={16} />
					Add Category
				</button>
			</div>

			{/* Table Area - Smaller spacing */}
			<div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg">
				<table className="w-full text-left border-collapse">
					<thead>
						<tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
							<th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
								Category Name
							</th>
							<th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
								URL Slug
							</th>
							<th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">
								Actions
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
						{isLoading ? (
							<tr>
								<td colSpan={3} className="py-12 text-center text-slate-400 text-sm italic">
									Đang tải dữ liệu...
								</td>
							</tr>
						) : paginatedCategories.length === 0 ? (
							<tr>
								<td colSpan={3} className="py-12 text-center text-slate-400 text-sm italic">
									Không tìm thấy danh mục nào
								</td>
							</tr>
						) : (
							paginatedCategories.map((cat) => (
								<React.Fragment key={cat.id}>
									<tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
										<td className="px-4 py-3">
											<div className="flex items-center gap-3">
												<button
													onClick={() => toggleRow(Number(cat.id))}
													className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors text-slate-400"
												>
													{expandedRows.has(Number(cat.id)) ? (
														<ChevronDown size={14} />
													) : (
														<ChevronRight size={14} />
													)}
												</button>
												<div className="size-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-700 overflow-hidden">
													{cat.iconUrl ? (
														<img src={cat.iconUrl} alt="" className="size-5 object-contain" />
													) : (
														<FolderOpen size={16} />
													)}
												</div>
												<span className="font-bold text-slate-700 dark:text-slate-200 text-[15px]">
													{cat.name}
												</span>
											</div>
										</td>
										<td className="px-4 py-3 font-mono text-[13px] text-slate-500">
											{cat.slug}
										</td>
										<td className="px-4 py-3 text-right">
											<div className="flex items-center justify-end gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
												<button
													onClick={() => openCreateModal(Number(cat.id))}
													className="p-1.5 text-primary hover:bg-primary/5 rounded-md transition-all"
													title="Thêm sub-category"
												>
													<Plus size={16} />
												</button>
												{!isActiveFilter && (
													<button
														onClick={() => handleAccept(Number(cat.id))}
														className="p-1.5 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-md transition-all"
														title="Duyệt"
													>
														<CheckCircle size={16} />
													</button>
												)}
												<button
													onClick={() => openEditModal(cat)}
													className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-md transition-all"
													title="Sửa"
												>
													<Edit2 size={16} />
												</button>
												{!isActiveFilter && (
													<button
														onClick={() => handleRemove(Number(cat.id))}
														className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-md transition-all"
														title="Xóa nháp"
													>
														<Trash2 size={16} />
													</button>
												)}
											</div>
										</td>
									</tr>

									<AnimatePresence>
										{expandedRows.has(Number(cat.id)) &&
											cat.subCategories?.map((sub) => (
												<motion.tr
													key={sub.id}
													initial={{ opacity: 0, height: 0 }}
													animate={{ opacity: 1, height: "auto" }}
													exit={{ opacity: 0, height: 0 }}
													className="bg-slate-50/20 dark:bg-slate-800/10 border-l-2 border-primary/30"
												>
													<td className="px-4 py-2 pl-14">
														<div className="flex items-center gap-2">
															<div className="size-6 rounded-md bg-white dark:bg-slate-900 flex items-center justify-center text-slate-400 border border-slate-100 dark:border-slate-800">
																{cat.iconUrl ? (
																	<img src={cat.iconUrl} alt="" className="size-4 object-contain opacity-60" />
																) : (
																	<div className="size-1 rounded-full bg-slate-300" />
																)}
															</div>
															<span className="text-sm font-medium text-slate-600 dark:text-slate-300">
																{sub.name}
															</span>
														</div>
													</td>
													<td className="px-4 py-2 font-mono text-xs text-slate-400">
														{sub.slug}
													</td>
													<td className="px-4 py-2 text-right">
														<div className="flex items-center justify-end gap-1">
															{!isActiveFilter && (
																<button
																	onClick={() => handleAccept(Number(sub.id))}
																	className="p-1 px-1.5 text-emerald-500 hover:bg-emerald-50 rounded-md transition-all"
																>
																	<CheckCircle size={14} />
																</button>
															)}
															<button
																onClick={() => openEditModal({ ...sub, parentCategoryId: cat.id } as any)}
																className="p-1 px-1.5 text-slate-400 hover:text-primary rounded-md transition-all"
															>
																<Edit2 size={14} />
															</button>
															{!isActiveFilter && (
																<button
																	onClick={() => handleRemove(Number(sub.id))}
																	className="p-1 px-1.5 text-slate-400 hover:text-rose-500 rounded-md transition-all"
																>
																	<Trash2 size={14} />
																</button>
															)}
														</div>
													</td>
												</motion.tr>
											))}
									</AnimatePresence>
								</React.Fragment>
							))
						)}
					</tbody>
				</table>
			</div>

			{/* Pagination Area */}
			{totalCount > pageSize && (
				<div className="flex items-center justify-between pt-4 px-1 text-xs text-slate-500">
					<div>
						Đang hiển thị <span className="font-bold text-slate-700 dark:text-slate-200">{paginatedCategories.length}</span> danh mục chính
					</div>
					<div className="flex items-center gap-1.5">
						<button
							disabled={currentPage === 1}
							onClick={() => setCurrentPage((prev) => prev - 1)}
							className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-all font-semibold"
						>
							Previous
						</button>
						<div className="flex items-center gap-1">
							{[...Array(Math.ceil(totalCount / pageSize))].map((_, i) => (
								<button
									key={i}
									onClick={() => setCurrentPage(i + 1)}
									className={`size-8 rounded-lg transition-all font-bold ${currentPage === i + 1 ? "bg-primary text-white" : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 hover:bg-slate-50"}`}
								>
									{i + 1}
								</button>
							))}
						</div>
						<button
							disabled={currentPage === Math.ceil(totalCount / pageSize)}
							onClick={() => setCurrentPage((prev) => prev + 1)}
							className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-all font-semibold"
						>
							Next
						</button>
					</div>
				</div>
			)}

			<CategoryModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				category={selectedCategory}
				onSave={fetchAllCategories}
				allParentCategories={allCategories.map((c) => ({
					id: c.id,
					name: c.name,
					slug: c.slug,
				}))}
				initialParentId={defaultParentId}
			/>
		</div>
	);
};

export default AdminCategoryManagement;

import React, { useEffect, useState } from "react";
import { X, Image as ImageIcon, Save, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { AdminCategory, BaseCategory } from "@/features/common/types/category";
import { categoryService } from "@/features/common";
import { toast } from "sonner";

interface CategoryModalProps {
	isOpen: boolean;
	onClose: () => void;
	category?: AdminCategory | null; // Nếu có category thì là Edit, nếu không là Create
	onSave: () => void;
	allParentCategories: BaseCategory[];
	initialParentId?: number | null;
}

const CategoryModal = ({
	isOpen,
	onClose,
	category,
	onSave,
	allParentCategories,
	initialParentId,
}: CategoryModalProps) => {
	const isEdit = !!category;
	const [formData, setFormData] = useState({
		name: "",
		slug: "",
		description: "",
		parentCategoryId: "" as string | number,
		iconUrl: "",
	});
	const [isSaving, setIsSaving] = useState(false);

	useEffect(() => {
		if (category) {
			setFormData({
				name: category.name,
				slug: category.slug,
				description: category.description || "",
				parentCategoryId: category.parentCategoryId || "",
				iconUrl: category.iconUrl || "",
			});
		} else {
			setFormData({
				name: "",
				slug: "",
				description: "",
				parentCategoryId: initialParentId || "",
				iconUrl: "",
			});
		}
	}, [category, isOpen, initialParentId]);

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
		>,
	) => {
		const { name, value } = e.target;
		setFormData((prev) => {
			const newData = { ...prev, [name]: value };
			// Tự động tạo slug nếu đang nhập tên và không phải chế độ Edit (hoặc tùy bạn muốn)
			if (name === "name" && !isEdit) {
				newData.slug = value
					.toLowerCase()
					.replace(/\s+/g, "-")
					.replace(/[^\w-]+/g, "");
			}
			return newData;
		});
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSaving(true);
		try {
			const payload = {
				...formData,
				id: category?.id,
				parentCategoryId:
					formData.parentCategoryId === ""
						? null
						: Number(formData.parentCategoryId),
			};

			if (isEdit) {
				await categoryService.updateCategory(
					Number(category.id),
					payload,
				);
				toast.success("Cập nhật danh mục thành công");
			} else {
				await categoryService.createCategory(payload);
				toast.success(
					"Thêm danh mục mới thành công (Mặc định: Pending)",
				);
			}
			onSave();
			onClose();
		} catch (error: any) {
			toast.error(error.response?.data?.message || "Đã có lỗi xảy ra");
		} finally {
			setIsSaving(false);
		}
	};

	if (!isOpen) return null;

	return (
		<AnimatePresence>
			<div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
				<motion.div
					initial={{ opacity: 0, scale: 0.95, y: 20 }}
					animate={{ opacity: 1, scale: 1, y: 0 }}
					exit={{ opacity: 0, scale: 0.95, y: 20 }}
					className="bg-white dark:bg-slate-950 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
				>
					{/* Header */}
					<div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
						<h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
							{isEdit ? (
								<Save className="size-5 text-primary" />
							) : (
								<Plus className="size-5 text-primary" />
							)}
							{isEdit ? "Edit Category" : "Add New Category"}
						</h2>
						<button
							onClick={onClose}
							className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
						>
							<X className="size-5 text-slate-400" />
						</button>
					</div>

					<form onSubmit={handleSubmit} className="p-6 space-y-5">
						{/* Name */}
						<div className="space-y-1.5">
							<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
								Tên danh mục
							</label>
							<input
								name="name"
								value={formData.name}
								onChange={handleChange}
								required
								className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
								placeholder="VD: Phát triển Web"
							/>
						</div>

						{/* Slug */}
						<div className="space-y-1.5">
							<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
								URL Slug
							</label>
							<input
								name="slug"
								value={formData.slug}
								onChange={handleChange}
								required
								className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-mono text-sm"
								placeholder="vd: phat-trien-web"
							/>
						</div>

						{/* Parent Category Logic */}
						<div className="space-y-1.5">
							<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
								Danh mục cha
							</label>
							{isEdit && category?.isActive ? (
								<div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-400 font-medium">
									{allParentCategories.find(
										(c) =>
											Number(c.id) ===
											category.parentCategoryId,
									)?.name || "Danh mục chính"}
								</div>
							) : (
								<select
									name="parentCategoryId"
									value={formData.parentCategoryId}
									onChange={handleChange}
									className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none"
								>
									<option value="">LÀ DANH MỤC CHÍNH</option>
									{allParentCategories.map((cat) => (
										<option key={cat.id} value={cat.id}>
											{cat.name}
										</option>
									))}
								</select>
							)}
						</div>

						{/* Icon URL - Only for parent categories */}
						{formData.parentCategoryId === "" && (
							<div className="space-y-1.5">
								<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1 flex items-center gap-2">
									<ImageIcon className="size-4" /> Icon URL
								</label>
								<input
									name="iconUrl"
									value={formData.iconUrl}
									onChange={handleChange}
									className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
									placeholder="https://example.com/icon.png"
								/>
							</div>
						)}

						<div className="pt-4 flex gap-3">
							<button
								type="button"
								onClick={onClose}
								className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 transition-all active:scale-95"
							>
								Cancel
							</button>
							<button
								type="submit"
								disabled={isSaving}
								className="flex-2 px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95 disabled:opacity-50"
							>
								{isSaving
									? "Processing..."
									: isEdit
										? "Save Changes"
										: "Create Category"}
							</button>
						</div>
					</form>
				</motion.div>
			</div>
		</AnimatePresence>
	);
};

export default CategoryModal;

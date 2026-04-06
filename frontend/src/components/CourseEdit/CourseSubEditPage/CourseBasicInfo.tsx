import { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import {
	Sparkles,
	CheckCircle2,
	AlertCircle,
	Type,
	Layers,
	Target,
} from "lucide-react";
import CourseHeader from "../Utils/CourseHeader";
import { useCategoryStore } from "@/stores/useCategoryStore";
import CourseDraftSkeleton from "../Utils/CourseEditSkeleton";
import { useFormStore } from "@/stores/useFormStore";
import CourseImageUploader from "../BasicInfo/CourseImageLoader";
import { z } from "zod";
import { toast } from "sonner";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import api from "@/lib/axios";
import { categoryService } from "@/services/categoryService";
import type { BaseCategory } from "@/types/category";
import CourseSaveButton from "../Utils/CourseSaveButton";
import TiptapEditor from "../BasicInfo/TipTapEditor";

const courseSchema = z
	.object({
		title: z.string(),

		// Xử lý Category: Nếu là chuỗi rỗng thì biến thành undefined,
		// nếu có giá trị thì ép sang number.
		categoryId: z.string(),

		// Tương tự cho subCategory
		subCategoryId: z.string(),

		level: z.enum(["Beginner", "Intermediate", "Advanced"], {
			message: "Vui lòng chọn một mức độ hợp lệ",
		}),
		description: z
			.string()
			.min(10, "Mô tả phải có ít nhất 10 ký tự")
			.or(z.literal("")),
		thumbnailKey: z.string().optional(),
	})
	.superRefine((data, ctx) => {
		if (data.categoryId !== "" && data.subCategoryId === "") {
			ctx.addIssue({
				code: "custom",
				message:
					"Vui lòng chọn danh mục con khi đã chọn danh mục chính",
				path: ["subCategoryId"],
			});
		}
	});
// Tự động tạo Type CourseForm từ Schema trên
export type CourseForm = z.infer<typeof courseSchema>;

const CourseBasicInfo = () => {
	const courseId = useParams().courseId; // Lấy courseId từ URL nếu cần
	const { setDirty: setGlobalDirty, setSaving: setGlobalSaving } =
		useFormStore();
	const categories = useRef<BaseCategory[]>([]); // Dùng useRef để lưu categories
	const { getSubCategories, subCategories, isFetchingSubs } =
		useCategoryStore();
	const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
	const [isSaving, setIsSaving] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const navigate = useNavigate();
	const { fetchCompletionStatus } = useOutletContext<{
		fetchCompletionStatus: () => void;
	}>();

	const {
		register,
		handleSubmit,
		control,
		watch,
		setValue,
		reset, // Thêm reset để đưa form về trạng thái "đã lưu"
		formState: { errors, isDirty }, // Lấy isDirty từ formState
	} = useForm<CourseForm>({
		defaultValues: {
			title: "Advanced SQL Challenges",
			categoryId: "",
			subCategoryId: "",
			level: "Beginner",
			description: "",
			thumbnailKey: "",
		},
	});

	const selectedCatId = watch("categoryId");

	useEffect(() => {
		if (selectedCatId && selectedCatId !== "") {
			getSubCategories(selectedCatId);
		}
	}, [selectedCatId, getSubCategories]);

	// 1. Đồng bộ trạng thái Dirty lên Store (cho Header nhận diện)
	useEffect(() => {
		const hasChanges = isDirty || thumbnailFile !== null;
		setGlobalDirty(hasChanges);
	}, [isDirty, thumbnailFile, setGlobalDirty]);

	const getCategories = async () => {
		try {
			const data = await categoryService.fetchCategories();

			categories.current = data;
		} catch (error) {
			console.error("Lỗi khi fetch categories:", error);
		}
	};
	const fetchAllData = async () => {
		try {
			setIsLoading(true);

			// 1. Gọi song song cả danh mục và thông tin khóa học
			const [categoriesRes, courseRes] = await Promise.all([
				getCategories(), // Giả định hàm này trả về data hoặc update store
				api.get(
					`/courses/${courseId}?fields=title,categoryId,subCategoryId,level,description,thumbnailKey`,
				),
			]);

			const courseData = courseRes.data;

			// // 2. Nếu có categoryId, phải load subCategories TRƯỚC khi reset form
			// if (courseData.categoryId) {
			// 	await getSubCategories(courseData.categoryId);
			// }

			// 3. Dùng reset để gán toàn bộ data vào form một lần duy nhất
			// Ép kiểu về string để khớp với Zod schema (z.string())
			reset({
				title: courseData.title || "",
				categoryId: courseData.categoryId?.toString() || "",
				subCategoryId: courseData.subCategoryId?.toString() || "",
				level: courseData.level || "Beginner",
				description: courseData.description || "",
				thumbnailKey: courseData.thumbnailKey || "",
			});
		} catch (error) {
			if ((error as any).response?.status === 403) {
				navigate("/forbidden");
			}
			toast.error("Không thể tải dữ liệu khóa học");
			console.error(error);
		} finally {
			setIsLoading(false);
		}
	};

	// 3. Xử lý lưu form
	const onSubmit = async (data: CourseForm) => {
		setIsSaving(true);
		setGlobalSaving(true);
		try {
			const payload = {
				...data,
				categoryId: data.categoryId || null,
				subCategoryId: data.subCategoryId || null,
				description: data.description || null,
				thumbnailKey: data.thumbnailKey || null,
			};

			// 1. Lưu thông tin cơ bản
			await api.patch(`/courses/${courseId}/basic-info`, payload);

			// 2. Cập nhật lại trạng thái hoàn thành ở Sidebar (Cha)
			await fetchCompletionStatus();

			// 3. Reset trạng thái isDirty của form về false với dữ liệu mới nhất
			reset(data);

			toast.success("Lưu thành công");
		} catch (error) {
			console.error("Lỗi khi lưu:", error);
			toast.error("Có lỗi xảy ra khi lưu");
		} finally {
			setIsSaving(false);
			setGlobalSaving(false);
		}
	};

	useEffect(() => {
		fetchAllData();
	}, [courseId]);

	if (isLoading) return <CourseDraftSkeleton />;

	return (
		<div className="flex-1 min-h-screen bg-[#fcfcfd] dark:bg-[#020617] pb-20 custom-scrollbar">
			<form className="max-w-5xl mx-auto pt-12">
				<CourseHeader
					title="Thông tin khóa học"
					description="Cung cấp tiêu đề và nội dung chi tiết cho khóa học."
					actions={
						<CourseSaveButton
							isDirty={isDirty || thumbnailFile !== null}
							isSaving={isSaving}
							onSave={handleSubmit(onSubmit)}
						/>
					}
				/>

				<div onSubmit={handleSubmit(onSubmit)} className="space-y-8">
					{/* SECTION 1: TIÊU ĐỀ & MÔ TẢ */}
					<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-8 shadow-sm space-y-8">
						{/* Title Section */}
						<div className="space-y-2">
							<label className="text-[13px] font-bold text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
								<Type size={16} className="text-indigo-500" />{" "}
								Tiêu đề khóa học
							</label>
							<div className="relative">
								<input
									{...register("title", {
										required: "Vui lòng nhập tiêu đề",
									})}
									className={`modern-input ${errors.title ? "border-red-400 ring-4 ring-red-400/5" : ""}`}
									placeholder="Thêm tiêu đề hấp dẫn cho khóa học của bạn..."
								/>
								{errors.title && (
									<AlertCircle
										size={18}
										className="absolute right-4 top-1/2 -translate-y-1/2 text-red-500"
									/>
								)}
							</div>
						</div>

						{/* Description (Tiptap) Section - Đưa lên dưới Title */}
						<div className="space-y-4">
							<div className="flex items-center justify-between ml-1">
								<label className="text-[13px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
									<Sparkles
										size={16}
										className="text-indigo-500"
									/>{" "}
									Nội dung bài tập & Yêu cầu
								</label>
								<div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-tighter bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
									<CheckCircle2
										size={10}
										className="text-green-500"
									/>{" "}
									Tiptap Engine Ready
								</div>
							</div>

							<Controller
								name="description"
								control={control}
								render={({ field }) => (
									<TiptapEditor
										value={field.value}
										onChange={field.onChange}
									/>
								)}
							/>
						</div>
					</div>

					{/* SECTION 2: CATEGORY, SUB & LEVEL */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-6 shadow-sm">
							<label className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
								<Layers size={14} /> Danh mục chính
							</label>
							<select
								{...register("categoryId")}
								className="modern-select appearance-none"
							>
								<option value="">Chọn danh mục</option>
								{categories.current.map((cat) => (
									<option key={cat.id} value={cat.id}>
										{cat.name}
									</option>
								))}
							</select>
						</div>

						<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-6 shadow-sm">
							<label className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
								<Target size={14} /> Danh mục con
							</label>
							<select
								{...register("subCategoryId")}
								disabled={!selectedCatId || isFetchingSubs}
								className="modern-select appearance-none disabled:opacity-50"
								key={subCategories.length}
							>
								<option value="">Chọn danh mục con</option>
								{!isFetchingSubs &&
									subCategories.map((sub) => (
										<option key={sub.id} value={sub.id}>
											{sub.name}
										</option>
									))}
							</select>
						</div>

						<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-6 shadow-sm">
							<label className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
								<Sparkles size={14} /> Độ khó
							</label>
							<select
								{...register("level")}
								className="modern-select appearance-none"
							>
								<option value="Beginner">Cơ bản</option>
								<option value="Intermediate">Trung cấp</option>
								<option value="Advanced">Nâng cao</option>
							</select>
						</div>
					</div>

					{!isLoading && (
						<CourseImageUploader
							setValue={setValue}
							defaultThumbnailKey={watch("thumbnailKey")}
						/>
					)}
				</div>
			</form>
		</div>
	);
};

export default CourseBasicInfo;

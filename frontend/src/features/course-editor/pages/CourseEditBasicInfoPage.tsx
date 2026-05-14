import { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { AlertCircle } from "lucide-react";
import CourseEditHeader from "../components/Utils/CourseEditHeader";
import { useCategoryStore, useFormStore } from "@/features/common";
import CourseDraftSkeleton from "../components/Utils/CourseEditSkeleton";
import CourseImageUploader from "../components/BasicInfo/CourseImageLoader";
import { z } from "zod";
import { toast } from "sonner";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import api from "@/shared/lib/axios";
import { categoryService } from "@/features/common";
import type { BaseCategory } from "@/features/common/types/category";
import TiptapEditor from "../components/BasicInfo/TipTapEditor";
import { zodResolver } from "@hookform/resolvers/zod";
import CoursePromoVideoUploader from "../components/BasicInfo/CoursePromoVideoUploader";
import type { Asset } from "@/features/common/types/course";
import TopicSelector, { type Topic } from "../components/BasicInfo/TopicSelector";

const MIN_DESCRIPTION_WORDS = 200;
const MAX_DESCRIPTION_WORDS = 2000;
const MAX_TITLE_LENGTH = 60;
const MAX_SUBTITLE_LENGTH = 120;

const stripHtml = (html: string) => {
	// Replace all HTML tags with a space to prevent words from sticking together
	return html.replace(/<[^>]*>/g, " ");
};

const countWords = (html: string) => {
	const text = stripHtml(html).trim();
	if (!text) return 0;
	return text.split(/\s+/).filter(Boolean).length;
};

const baseCourseSchema = z
	.object({
		title: z
			.string()
			.min(1, "Vui lòng nhập tiêu đề khóa học")
			.max(
				MAX_TITLE_LENGTH,
				`Tiêu đề không được vượt quá ${MAX_TITLE_LENGTH} ký tự`,
			),
		subtitle: z
			.string()
			.max(
				MAX_SUBTITLE_LENGTH,
				`Subtitle không được vượt quá ${MAX_SUBTITLE_LENGTH} ký tự`,
			)
			.optional(),

		categoryId: z.string().min(1, "Vui lòng chọn danh mục chính"),

		subCategoryId: z.string().min(1, "Vui lòng chọn danh mục con"),

		level: z.enum(["Beginner", "Intermediate", "Advanced"] as const, {
			error: "Vui lòng chọn mức độ khóa học",
		}),

		description: z
			.string()
			.refine((val) => {
				if (!val || val === "<p></p>") return true;
				const wordCount = countWords(val);
				return wordCount >= MIN_DESCRIPTION_WORDS;
			}, `Mô tả phải có ít nhất ${MIN_DESCRIPTION_WORDS} từ`)
			.refine((val) => {
				if (!val) return true;
				const wordCount = countWords(val);
				return wordCount <= MAX_DESCRIPTION_WORDS;
			}, `Mô tả không được vượt quá ${MAX_DESCRIPTION_WORDS} từ`)
			.or(z.literal("")),

		thumbnailKey: z.string().optional(),
		promoVideoAssetId: z.number().nullable().optional(),

		topicIds: z.array(z.number()).optional(),
		primaryTopicId: z.number().nullable().optional(),
		status: z.string().optional(),
	});

const courseSchema = baseCourseSchema.superRefine((data, ctx) => {
		if (data.status !== "Published") {
			if (!data.topicIds || data.topicIds.length === 0) {
				ctx.addIssue({
					code: "custom",
					message: "Vui lòng chọn ít nhất 1 chủ đề",
					path: ["topicIds"],
				});
			} else if (data.topicIds.length > 4) {
				ctx.addIssue({
					code: "custom",
					message: "Chỉ được chọn tối đa 4 chủ đề",
					path: ["topicIds"],
				});
			}

			if (data.primaryTopicId === null || data.primaryTopicId === undefined) {
				ctx.addIssue({
					code: "custom",
					message: "Vui lòng chọn chủ đề chính",
					path: ["primaryTopicId"],
				});
			}
		}

		if (data.categoryId && !data.subCategoryId) {
			ctx.addIssue({
				code: "custom",
				message: "Vui lòng chọn danh mục con",
				path: ["subCategoryId"],
			});
		}
	});

export interface CourseForm {
	title: string;
	subtitle?: string;
	categoryId: string;
	subCategoryId: string;
	level: "Beginner" | "Intermediate" | "Advanced";
	description: string;
	thumbnailKey?: string;
	promoVideoAssetId?: number | null;
	topicIds: number[];
	primaryTopicId: number | null;
	status?: string;
}

const CourseEditBasicInfoPage = () => {
	const courseId = useParams().courseId;
	const {
		setDirty: setGlobalDirty,
		setSaving: setGlobalSaving,
		setSaveAction,
	} = useFormStore();
	const categories = useRef<BaseCategory[]>([]);
	const {
		getSubCategories,
		subCategories,
		isFetchingSubs,
		clearSubCategories,
	} = useCategoryStore();
	const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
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
		reset,
		formState: { errors, isDirty },
	} = useForm<CourseForm>({
		resolver: zodResolver(courseSchema) as any,
		defaultValues: {
			title: "",
			subtitle: "",
			categoryId: "",
			subCategoryId: "",
			level: "Beginner",
			description: "",
			thumbnailKey: "",
			promoVideoAssetId: null,
			topicIds: [],
			primaryTopicId: null,
			status: "Draft",
		},
	});

	const [promoVideoAsset, setPromoVideoAsset] = useState<Asset | null>(null);
	const initialSubCatId = useRef<string | null>(null);
	const [selectedTopicsObj, setSelectedTopicsObj] = useState<Topic[]>([]);

	const selectedCatId = watch("categoryId");
	const titleValue = watch("title") || "";
	const subtitleValue = watch("subtitle") || "";
	const descriptionValue = watch("description") || "";

	// Theo dõi để gán lại SubCategoryId khi danh sách subCategories đã được load xong
	useEffect(() => {
		if (!isFetchingSubs && subCategories.length > 0 && initialSubCatId.current) {
			const exists = subCategories.some(s => s.id.toString() === initialSubCatId.current);
			if (exists) {
				setValue("subCategoryId", initialSubCatId.current, { shouldDirty: false });
				initialSubCatId.current = null; // Reset sau khi đã gán xong
			}
		}
	}, [isFetchingSubs, subCategories, setValue]);

	// Theo dõi thay đổi của CategoryId để nạp SubCategories
	useEffect(() => {
		if (selectedCatId && selectedCatId !== "") {
			getSubCategories(selectedCatId);
		} else {
			clearSubCategories();
		}
	}, [selectedCatId, getSubCategories, clearSubCategories]);

	// Quan trọng: Tự động xóa danh mục con khi danh mục chính thay đổi bởi người dùng
	// Điều này giúp tránh việc gửi dữ liệu không nhất quán lên server
	const [prevCatId, setPrevCatId] = useState(selectedCatId);
	useEffect(() => {
		if (prevCatId && selectedCatId !== prevCatId && !isLoading) {
			setValue("subCategoryId", "", { shouldDirty: true });
		}
		setPrevCatId(selectedCatId);
	}, [selectedCatId, setValue, prevCatId, isLoading]);

	useEffect(() => {
		const hasChanges = isDirty || thumbnailFile !== null;
		setGlobalDirty(hasChanges);

		setSaveAction(handleSubmit(onSubmit));

		return () => {
			setSaveAction(null);
		};
	}, [isDirty, thumbnailFile, setGlobalDirty, setSaveAction, handleSubmit]);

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
			const [_, courseRes] = await Promise.all([
				getCategories(),
				api.get(
					`/courses/${courseId}?fields[course]=title,subtitle,categoryId,subCategoryId,level,description,thumbnailKey,promoVideoAssetId,promoVideoAsset,courseTopics,status&fields[asset]=id,title,key,status`,
				),
			]);

			const courseData = courseRes.data;
			console.log("Course Data Loaded:", courseData);

			// Nạp danh mục con trước khi reset form để đồng bộ UI
			if (courseData.categoryId) {
				await getSubCategories(courseData.categoryId.toString());
			} else {
				clearSubCategories();
			}

			// Lưu lại ID để useEffect gán sau khi subCategories nạp xong
			initialSubCatId.current = courseData.subCategoryId?.toString() || null;

			const levelMap: Record<number, "Beginner" | "Intermediate" | "Advanced"> = {
				0: "Beginner",
				1: "Intermediate",
				2: "Advanced",
			};

			const mappedLevel = typeof courseData.level === "number" 
				? levelMap[courseData.level] 
				: courseData.level;

			reset({
				title: courseData.title || "",
				subtitle: courseData.subtitle || "",
				categoryId: courseData.categoryId?.toString() || "",
				subCategoryId: courseData.subCategoryId?.toString() || "",
				level: mappedLevel || "Beginner",
				description: courseData.description || "",
				thumbnailKey: courseData.thumbnailKey || "",
				promoVideoAssetId: courseData.promoVideoAssetId || null,
				topicIds: courseData.courseTopics?.map((ct: any) => ct.topicId) || [],
				primaryTopicId: courseData.courseTopics?.find((ct: any) => ct.isPrimary)?.topicId || null,
				status: courseData.status || "Draft",
			});
			setPromoVideoAsset(courseData.promoVideoAsset || null);
			
			if (courseData.courseTopics) {
				const mappedTopics = courseData.courseTopics.map((ct: any) => ({
					id: ct.topicId,
					name: ct.topic?.name || `Topic ${ct.topicId}` 
				}));
				setSelectedTopicsObj(mappedTopics);
			}
		} catch (error) {
			if ((error as any).response?.status === 403) {
				navigate("/forbidden");
			}
			toast.error("Không thể tải dữ liệu khóa học");
		} finally {
			setIsLoading(false);
		}
	};

	const onSubmit = async (data: CourseForm) => {
		setGlobalSaving(true);
		try {
			const levelReverseMap: Record<string, number> = {
				"Beginner": 0,
				"Intermediate": 1,
				"Advanced": 2,
			};

			const payload = {
				...data,
				categoryId: data.categoryId ? parseInt(data.categoryId) : null,
				subCategoryId: data.subCategoryId
					? parseInt(data.subCategoryId)
					: null,
				level: levelReverseMap[data.level],
				description: data.description || null,
				thumbnailKey: data.thumbnailKey || null,
				promoVideoAssetId: data.promoVideoAssetId || null,
				topicIds: data.topicIds,
				primaryTopicId: data.primaryTopicId,
			};

			await api.patch(`/courses/${courseId}/basic-info`, payload);
			await fetchCompletionStatus();
			reset(data);
			toast.success("Lưu thành công");
		} catch (error) {
			console.error("Lỗi khi lưu:", error);
			toast.error("Có lỗi xảy ra khi lưu");
		} finally {
			setGlobalSaving(false);
		}
	};

	useEffect(() => {
		fetchAllData();
	}, [courseId]);

	if (isLoading) return <CourseDraftSkeleton />;

	return (
		<div className="flex-1 min-h-screen bg-[#fcfcfd] dark:bg-[#020617] pb-20 custom-scrollbar">
			<form className="max-w-5xl mx-auto pt-10 px-6">
				<CourseEditHeader
					title="Thông tin cơ bản"
					description="Cung cấp các thông tin nền tảng giúp học viên dễ dàng tìm thấy và hiểu về khóa học của bạn."
				/>

				<div className="mt-8 bg-white dark:bg-[#111827]/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 shadow-sm space-y-10">
					{/* TIÊU ĐỀ & MÔ TẢ */}
					<div className="space-y-6">
						<div className="space-y-2">
							<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
								Tiêu đề khóa học
							</label>
							<div className="relative">
								<input
									{...register("title")}
									className={`w-full bg-white dark:bg-slate-900 border ${
										errors.title
											? "border-red-500 ring-2 ring-red-500/10"
											: "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
									} rounded-xl px-4 py-3.5 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all pr-16 font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400`}
									placeholder="Ví dụ: Lập trình ReactJS từ cơ bản đến nâng cao"
								/>
								<div className="absolute right-4 inset-y-0 flex items-center pointer-events-none">
									<span
										className={`text-[12px] font-bold ${
											titleValue.length > MAX_TITLE_LENGTH
												? "text-red-500"
												: "text-slate-300 dark:text-slate-600"
										}`}
									>
										{titleValue.length}/{MAX_TITLE_LENGTH}
									</span>
								</div>
							</div>
							{errors.title && (
								<ErrorMessage message={errors.title.message} />
							)}
						</div>

						<div className="space-y-2">
							<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
								Subtitle
							</label>
							<div className="relative">
								<input
									{...register("subtitle")}
									className={`w-full bg-white dark:bg-slate-900 border ${
										errors.subtitle
											? "border-red-500 ring-2 ring-red-500/10"
											: "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
									} rounded-xl px-4 py-3.5 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all pr-20 font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400`}
									placeholder="Ví dụ: Build practical projects with Python"
								/>
								<div className="absolute right-4 inset-y-0 flex items-center pointer-events-none">
									<span
										className={`text-[12px] font-bold ${
											subtitleValue.length >
											MAX_SUBTITLE_LENGTH
												? "text-red-500"
												: "text-slate-300 dark:text-slate-600"
										}`}
									>
										{subtitleValue.length}/
										{MAX_SUBTITLE_LENGTH}
									</span>
								</div>
							</div>
							{errors.subtitle && (
								<ErrorMessage
									message={errors.subtitle.message}
								/>
							)}
						</div>

						<div className="space-y-3">
							<div className="flex items-center justify-between ml-1">
								<label className="text-sm font-bold text-slate-700 dark:text-slate-300">
									Mô tả tóm tắt
								</label>
								<div className="flex items-center gap-2">
									<span
										className={`text-[12px] font-bold ${
											countWords(descriptionValue) >
												MAX_DESCRIPTION_WORDS ||
											(descriptionValue.length > 0 &&
												countWords(descriptionValue) <
													MIN_DESCRIPTION_WORDS)
												? "text-amber-500"
												: "text-slate-400"
										}`}
									>
										{countWords(descriptionValue)} words /{" "}
										{MAX_DESCRIPTION_WORDS}
									</span>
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
							{errors.description && (
								<ErrorMessage
									message={errors.description.message}
								/>
							)}
						</div>
					</div>

					{/* PHÂN LOẠI & TRÌNH ĐỘ */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
						<div className="space-y-2">
							<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
								Danh mục chính
							</label>
							<div className="relative">
								<select
									{...register("categoryId")}
									className="w-full appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-slate-700 dark:text-slate-200 font-medium"
								>
									<option value="">Chọn danh mục</option>
									{categories.current.map((cat) => (
										<option key={cat.id} value={cat.id.toString()}>
											{cat.name}
										</option>
									))}
								</select>
							</div>
							{errors.categoryId && (
								<ErrorMessage
									message={errors.categoryId.message}
								/>
							)}
						</div>

						<div className="space-y-2">
							<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
								Danh mục con
							</label>
							<div className="relative">
								<select
									{...register("subCategoryId")}
									disabled={!selectedCatId || isFetchingSubs}
									className="w-full appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-slate-700 dark:text-slate-200 font-medium disabled:opacity-50 disabled:bg-slate-50 dark:disabled:bg-slate-950"
								>
									<option value="">Chọn danh mục con</option>
									{!isFetchingSubs &&
										subCategories.map((sub) => (
											<option key={sub.id} value={sub.id.toString()}>
												{sub.name}
											</option>
										))}
								</select>
							</div>
							{errors.subCategoryId && (
								<ErrorMessage
									message={errors.subCategoryId.message}
								/>
							)}
						</div>

						<div className="space-y-2">
							<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
								Độ khó
							</label>
							<div className="relative">
								<select
									{...register("level")}
									className="w-full appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-slate-700 dark:text-slate-200 font-medium"
								>
									<option value="Beginner">Cơ bản</option>
									<option value="Intermediate">
										Trung cấp
									</option>
									<option value="Advanced">Nâng cao</option>
								</select>
							</div>
							{errors.level && (
								<ErrorMessage message={errors.level.message} />
							)}
						</div>
					</div>

					{/* CHỦ ĐỀ (TOPICS) */}
					<div className="pt-4 space-y-4">
						<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
							Các chủ đề (Topics)
						</label>
						{!isLoading && (
							<TopicSelector
								selectedTopics={selectedTopicsObj}
								primaryTopicId={watch("primaryTopicId")}
								onChange={(topics, primaryId) => {
									setSelectedTopicsObj(topics);
									setValue("topicIds", topics.map((t) => t.id), { shouldDirty: true, shouldValidate: true });
									setValue("primaryTopicId", primaryId, { shouldDirty: true, shouldValidate: true });
								}}
								error={errors.topicIds?.message || errors.primaryTopicId?.message}
							/>
						)}
						{(errors.topicIds || errors.primaryTopicId) && (
							<ErrorMessage message={errors.topicIds?.message || errors.primaryTopicId?.message} />
						)}
					</div>

					{/* HÌNH ẢNH KHÓA HỌC */}
					<div className="pt-4 space-y-4">
						<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
							Hình ảnh đại diện
						</label>
						{!isLoading && (
							<CourseImageUploader
								setValue={setValue}
								defaultThumbnailKey={watch("thumbnailKey")}
							/>
						)}
					</div>

					{/* VIDEO GIỚI THIỆU */}
					<div className="pt-4 space-y-4">
						<label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">
							Video giới thiệu
						</label>
						{!isLoading && (
							<CoursePromoVideoUploader
								initialAsset={promoVideoAsset}
								onSuccess={(assetId) => {
									setValue("promoVideoAssetId", assetId, {
										shouldDirty: true,
									});
								}}
							/>
						)}
					</div>
				</div>
			</form>
		</div>
	);
};

// --- Sub-components gọn sạch ---
const ErrorMessage = ({ message }: { message?: string }) => (
	<div className="flex items-center gap-1.5 mt-2 ml-1 text-red-500 animate-in fade-in slide-in-from-top-1 duration-200">
		<AlertCircle size={14} />
		<span className="text-[12px] font-bold">{message}</span>
	</div>
);
export default CourseEditBasicInfoPage;

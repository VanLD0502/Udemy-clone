import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form"; // Thêm Controller
import { motion, AnimatePresence } from "framer-motion";
import { useEditor, EditorContent } from "@tiptap/react"; // Tiptap
import StarterKit from "@tiptap/starter-kit"; // Tiptap
import {
	LogOut,
	Save,
	ImagePlus,
	ChevronDown,
	Bold,
	Italic,
	List,
	Link as LinkIcon,
	ArrowRight,
	Sparkles,
	CheckCircle2,
	AlertCircle,
	Type,
	Layers,
} from "lucide-react";

interface CourseForm {
	title: string;
	subtitle: string;
	category: string;
	level: string;
	description: string;
}

const CourseDraftBasicInfo = () => {
	const [previewUrl, setPreviewUrl] = useState<string | null>(
		"https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80",
	);
	const [isSaving, setIsSaving] = useState(false);

	const {
		register,
		handleSubmit,
		control, // Cần control để dùng với Tiptap
		formState: { errors },
	} = useForm<CourseForm>({
		defaultValues: {
			title: "Advanced React Patterns",
			level: "expert",
			category: "dev",
			description: "",
		},
	});

	const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			const url = URL.createObjectURL(file);
			setPreviewUrl(url);
		}
	};

	const onSubmit = async (data: CourseForm) => {
		setIsSaving(true);
		await new Promise((resolve) => setTimeout(resolve, 1500));
		console.log("Dữ liệu cuối cùng:", data);
		setIsSaving(false);
	};

	return (
		<motion.main
			initial={{ opacity: 0, y: 10 }}
			animate={{ opacity: 1, y: 0 }}
			className="flex-1 min-h-screen bg-[#fcfcfd] dark:bg-[#020617] pb-20 custom-scrollbar"
		>
			<div className="max-w-4xl mx-auto px-6 pt-12">
				{/* Header Section */}
				<header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
					<div className="space-y-2">
						<div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-[0.2em]">
							<Sparkles size={14} className="animate-pulse" />
							<span>Bước 1: Thông tin cơ bản</span>
						</div>
						<h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
							Tạo khóa học mới
						</h1>
					</div>

					<div className="flex items-center gap-3">
						<button className="flex items-center gap-2 px-4 py-2 text-slate-500 hover:text-red-500 transition-colors font-medium">
							<LogOut size={18} />
							<span>Thoát</span>
						</button>
						<button
							onClick={handleSubmit(onSubmit)}
							className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all text-slate-700 dark:text-slate-200 font-semibold"
						>
							<Save
								size={18}
								className={
									isSaving
										? "animate-spin text-indigo-500"
										: ""
								}
							/>
							{isSaving ? "Đang lưu..." : "Lưu nháp"}
						</button>
					</div>
				</header>

				<form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
					{/* Section 1: Định danh */}
					<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-8 shadow-sm">
						<div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-50 dark:border-slate-800">
							<div className="p-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg text-indigo-600">
								<Type size={20} />
							</div>
							<h2 className="text-xl font-bold dark:text-white">
								Tiêu đề & Mô tả ngắn
							</h2>
						</div>

						<div className="grid gap-6">
							<div className="space-y-2">
								<label className="text-[13px] font-bold text-slate-500 uppercase tracking-wider ml-1">
									Tiêu đề khóa học
								</label>
								<div className="relative flex items-center">
									<input
										{...register("title", {
											required: true,
										})}
										className={`modern-input ${errors.title ? "border-red-400 ring-4 ring-red-400/5" : ""}`}
										placeholder="Ví dụ: Master the Art of Microservices"
									/>
									{errors.title && (
										<div className="absolute right-4 flex items-center pointer-events-none text-red-500">
											<AlertCircle size={18} />
										</div>
									)}
								</div>
							</div>
							<div className="space-y-2">
								<label className="text-[13px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
									Phụ đề (Subtitle)
								</label>
								<input
									{...register("subtitle")}
									className="modern-input"
									placeholder="Một câu ngắn gọn về giá trị khóa học mang lại"
								/>
							</div>
						</div>
					</div>

					{/* Section 2: Phân loại & Cấp độ */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
						<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-8 shadow-sm">
							<div className="flex items-center gap-3 mb-6">
								<Layers size={18} className="text-indigo-500" />
								<h3 className="font-bold dark:text-white">
									Phân loại
								</h3>
							</div>
							<div className="relative flex items-center">
								<select
									{...register("category")}
									className="modern-select appearance-none pr-12"
								>
									<option value="dev">
										Lập trình (Development)
									</option>
									<option value="business">
										Kinh doanh (Business)
									</option>
								</select>
							</div>
						</div>

						<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-8 shadow-sm">
							<div className="flex items-center gap-3 mb-6">
								<Sparkles
									size={18}
									className="text-amber-500"
								/>
								<h3 className="font-bold dark:text-white">
									Cấp độ
								</h3>
							</div>
							<div className="relative flex items-center">
								<select
									{...register("level")}
									className="modern-select appearance-none pr-12"
								>
									<option value="beginner">
										Cơ bản (Beginner)
									</option>
									<option value="intermediate">
										Trung cấp (Intermediate)
									</option>
									<option value="expert">
										Nâng cao (Expert)
									</option>
								</select>
								<div className="absolute right-4 pointer-events-none text-slate-400">
									<ChevronDown size={18} />
								</div>
							</div>
						</div>
					</div>

					{/* Section 3: Hình ảnh */}
					<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-8 shadow-sm">
						<label className="text-[13px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-6 ml-1">
							Ảnh bìa khóa học
						</label>
						<div className="flex flex-col lg:flex-row gap-8 items-start">
							<div className="w-full lg:flex-1">
								<label className="group cursor-pointer relative flex flex-col items-center justify-center h-52 w-full rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-all">
									<input
										type="file"
										className="hidden"
										onChange={handleThumbnailChange}
									/>
									<div className="p-4 rounded-full bg-white dark:bg-slate-800 shadow-sm group-hover:scale-110 transition-transform mb-3">
										<ImagePlus
											className="text-indigo-600"
											size={24}
										/>
									</div>
									<span className="font-semibold text-slate-900 dark:text-white text-sm">
										Tải ảnh lên
									</span>
								</label>
							</div>
							<div className="w-full lg:w-72">
								<div className="relative aspect-video rounded-xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800">
									<AnimatePresence mode="wait">
										<motion.img
											key={previewUrl}
											initial={{ opacity: 0 }}
											animate={{ opacity: 1 }}
											src={previewUrl || ""}
											className="w-full h-full object-cover"
										/>
									</AnimatePresence>
									<div className="absolute top-2 left-2 bg-black/50 backdrop-blur-md text-[10px] text-white px-2 py-1 rounded-md flex items-center gap-1 font-bold">
										<CheckCircle2
											size={10}
											className="text-green-400"
										/>{" "}
										Preview
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* Section 4: Mô tả chi tiết với Tiptap */}
					<section className="space-y-4">
						<div className="flex items-center justify-between ml-1">
							<label className="text-[13px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
								Mô tả chi tiết khóa học
							</label>
							<span className="text-xs text-slate-400">
								Hỗ trợ bôi đen & định dạng
							</span>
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
					</section>

					<footer className="flex items-center justify-between pt-6">
						<button
							type="button"
							className="text-slate-400 hover:text-slate-600 font-bold transition-colors"
						>
							Xóa bản nháp
						</button>
						<motion.button
							whileHover={{ scale: 1.02, x: 5 }}
							whileTap={{ scale: 0.98 }}
							type="submit"
							className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-indigo-500/25 flex items-center gap-3 transition-all"
						>
							Tiếp tục: Chương trình học <ArrowRight size={20} />
						</motion.button>
					</footer>
				</form>
			</div>
		</motion.main>
	);
};

/**
 * Tiptap Editor Component nội bộ
 */
const TiptapEditor = ({
	value,
	onChange,
}: {
	value: string;
	onChange: (val: string) => void;
}) => {
	const editor = useEditor({
		extensions: [StarterKit],
		content: value,
		onUpdate: ({ editor }) => {
			onChange(editor.getHTML()); // Cập nhật nội dung cho React Hook Form
		},
		editorProps: {
			attributes: {
				class: "prose prose-slate dark:prose-invert focus:outline-none w-full p-6 min-h-[300px] max-w-none text-slate-700 dark:text-slate-300",
			},
		},
	});

	if (!editor) return null;

	return (
		<div className="group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden focus-within:ring-4 focus-within:ring-indigo-500/10 focus-within:border-indigo-500 transition-all">
			<div className="flex items-center gap-1 px-4 py-3 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
				<EditorBtn
					isActive={editor.isActive("bold")}
					onClick={() => editor.chain().focus().toggleBold().run()}
					icon={<Bold size={16} />}
				/>
				<EditorBtn
					isActive={editor.isActive("italic")}
					onClick={() => editor.chain().focus().toggleItalic().run()}
					icon={<Italic size={16} />}
				/>
				<div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />
				<EditorBtn
					isActive={editor.isActive("bulletList")}
					onClick={() =>
						editor.chain().focus().toggleBulletList().run()
					}
					icon={<List size={16} />}
				/>
				<div className="ml-auto text-[10px] font-medium text-slate-400 uppercase tracking-tight bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
					Tiptap Editor
				</div>
			</div>
			<EditorContent editor={editor} />
		</div>
	);
};

const EditorBtn = ({
	icon,
	onClick,
	isActive,
}: {
	icon: React.ReactNode;
	onClick: () => void;
	isActive?: boolean;
}) => (
	<button
		type="button"
		onClick={onClick}
		className={`p-2 rounded-lg transition-all ${isActive ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400" : "text-slate-500 hover:bg-white dark:hover:bg-slate-700 hover:text-indigo-500"}`}
	>
		{icon}
	</button>
);

export default CourseDraftBasicInfo;

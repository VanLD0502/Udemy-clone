import { useEffect, useRef, useState } from "react";
import {
	Plus,
	CheckCircle2,
	ChevronUp,
	ChevronDown,
	Video,
} from "lucide-react";
import api from "@/shared/lib/axios";
import axios from "axios";
import type { Asset, Lecture } from "@/features/common/types/course";
import { useParams } from "react-router-dom";
import { BaseStoreUrl } from "@/shared/lib/storeApi";
import type { UploadedFile } from "./LectureMainAsset";
import { assetService } from "@/features/common";
import VideoUploadingCard from "./VideoLoadingCard";
import LectureMainAsset from "./LectureMainAsset";
import SelectLectureVideo from "./SelectLectureVideo";
import InlineQuizEditor from "./InlineQuizEditor";
import type { LibraryAssetItem } from "./LibraryAssets";
import { toast } from "sonner";
import { useCurriculum } from "@/shared/contexts/curriculumContext";

const CHUNK_SIZE = 5 * 1024 * 1024;

export type LessonKind = "lecture" | "quiz";

type CurriculumLessonProps = {
	lecture: Lecture & { description?: string | null };
	order: number;
	lessonKind?: LessonKind;
};

const CurriculumLesson = ({
	lecture,
	order,
	lessonKind = "lecture",
}: CurriculumLessonProps) => {
	const courseId = useParams().courseId!;
	const { actions } = useCurriculum();

	const [isOpen, setIsOpen] = useState(false);
	const [status, setStatus] = useState<
		"idle" | "selecting" | "uploading" | "completed"
	>(() => {
		if (lessonKind === "quiz") {
			const hasMeta =
				Boolean(lecture.title?.trim()) ||
				Boolean((lecture.description ?? "").trim());
			return hasMeta ? "completed" : "idle";
		}
		return lecture.asset != null ? "completed" : "idle";
	});
	const [selectingMode, setSelectingMode] = useState<"menu" | "video">(
		"menu",
	);

	const [uploadProgress, setUploadProgress] = useState(0);
	const [currentFileName, setCurrentFileName] = useState("");
	const lastUpdateRef = useRef<number>(0);

	const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(
		lecture.asset as unknown as UploadedFile,
	);

	const [quizTitle, setQuizTitle] = useState(lecture.title ?? "");
	const [quizDescription, setQuizDescription] = useState(
		lecture.description ?? "",
	);

	const executeUpload = async (file: File) => {
		try {
			setCurrentFileName(file.name);
			setStatus("uploading");
			setUploadProgress(0);
			lastUpdateRef.current = Date.now();

			const key = await assetService.uploadVideo(
				file,
				"videos",
				(percent) => {
					const now = Date.now();
					if (now - lastUpdateRef.current > 100 || percent === 100) {
						setUploadProgress(percent);
						lastUpdateRef.current = now;
					}
				},
			);

			const asset: Asset = await assetService.createAsset(key, file.name);

			const newFile: UploadedFile = {
				id: asset.id,
				title: file.name,
				assetType: "Video",
				status: asset.status,
				createdAt: asset.createdAt,
			};

			setUploadedFile(newFile);

			await api.post(
				`/courses/${courseId}/lectures/${lecture.id}/assign-asset/${asset.id}`,
			);

			actions.onReplaceAsset(lecture.id, asset);
			setStatus("completed");
			setSelectingMode("menu");
		} catch (error) {
			console.error("Upload failed:", error);
			alert("Có lỗi xảy ra khi tải video lên!");
			setStatus("selecting");
			setSelectingMode("menu");
		}
	};

	const handleReplace = (_fileId: number, newFile: File) => {
		executeUpload(newFile);
	};

	const handleSelectFromLibrary = async (asset: LibraryAssetItem) => {
		try {
			await api.post(
				`/courses/${courseId}/lectures/${lecture.id}/assign-asset/${asset.id}`,
			);

			setUploadedFile({
				id: asset.id,
				title: asset.title,
				assetType: (asset.assetType as any) || "Video",
				status: (asset.status as any) || "Success",
				createdAt: asset.createdAt || new Date().toISOString(),
			});

			actions.onReplaceAsset(lecture.id, {
				id: asset.id,
				title: asset.title,
				assetType: (asset.assetType as any) || "Video",
				status: (asset.status as any) || "Success",
				createdAt: asset.createdAt || new Date().toISOString(),
			});

			setStatus("completed");
			setSelectingMode("menu");
			toast.success("Thêm video vào bài học thành công!");
		} catch (error) {
			console.log(error);
			toast.error("Có lỗi xảy ra khi chọn video từ thư viện!");
		}
	};

	const handleRemoveFromLibrary = async (asset: LibraryAssetItem) => {
		if (
			!confirm(
				`Bạn có chắc chắn muốn xóa vĩnh viễn tài nguyên "${asset.title}"?`,
			)
		)
			return;

		try {
			await api.delete(`/assets/${asset.id}`);
			// If the user deletes the asset currently in this lesson, reset local state
			if (uploadedFile && uploadedFile.id === asset.id) {
				setUploadedFile(null);
				setStatus("idle");
			}
		} catch (error) {
			console.error("Delete asset failed:", error);
			alert("Không thể xóa tài nguyên này.");
			throw error; // Re-throw so child can handle UI if needed
		}
	};

	const saveQuiz = async () => {
		// Logic moved to InlineQuizEditor
	};

	const headerKind = lessonKind === "quiz" ? "Quiz" : "Lecture";
	const lectureDone = uploadedFile?.status === "Success";
	const quizDone =
		lessonKind === "quiz" &&
		status === "completed" &&
		Boolean(quizTitle.trim());

	useEffect(() => {
		if (lessonKind === "quiz") {
			const hasMeta =
				Boolean(lecture.title?.trim()) ||
				Boolean((lecture.description ?? "").trim());
			setStatus(hasMeta ? "completed" : "idle");
		} else {
			setStatus(lecture.asset != null ? "completed" : "idle");
		}
		setSelectingMode("menu");
		setUploadedFile(lecture.asset as unknown as UploadedFile);
		setQuizTitle(lecture.title ?? "");
		setQuizDescription(lecture.description ?? "");
	}, [lecture.id, lecture.asset, lessonKind]);

	return (
		<div className="w-full border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden bg-white dark:bg-slate-900 mb-4 shadow-sm">
			<div className="flex items-center justify-between p-4 border-b border-slate-50 dark:border-slate-800">
				<div className="flex items-center gap-2 min-w-0">
					<CheckCircle2
						className={`w-5 h-5 shrink-0 ${
							lessonKind === "quiz"
								? quizDone
									? "text-green-500"
									: "text-slate-300"
								: lectureDone
									? "text-green-500"
									: "text-slate-300"
						}`}
					/>
					<h3
						className={`text-[15px] font-bold truncate ${lecture.isDeleted ? "line-through text-slate-400" : "text-slate-700 dark:text-slate-100"}`}
					>
						{headerKind} {order}:{" "}
						<span
							className={`ml-1 font-medium ${lecture.isDeleted ? "text-slate-300" : "text-slate-500 dark:text-slate-400"}`}
						>
							{lessonKind === "quiz"
								? quizTitle || lecture.title
								: lecture.title}
						</span>
					</h3>
					{lecture.isPendingUpdate && !lecture.isDeleted && (
						<span className="text-[9px] font-bold bg-amber-100 text-amber-700 px-1 py-0.5 rounded shrink-0">
							NEW
						</span>
					)}
					{lecture.isDeleted && (
						<span className="text-[9px] font-bold bg-red-100 text-red-700 px-1 py-0.5 rounded shrink-0">
							DELETED
						</span>
					)}
				</div>

				<div className="flex items-center gap-3 shrink-0">
					{(status === "idle" || status === "selecting") &&
						lessonKind !== "quiz" && (
							<button
								type="button"
								onClick={() => {
									setStatus(
										status === "selecting"
											? "idle"
											: "selecting",
									);
									setSelectingMode("menu");
									setIsOpen(true);
								}}
								className="flex items-center gap-1 px-4 py-1.5 border border-blue-200 dark:border-blue-900 rounded-none text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-950/70 font-bold text-sm transition-all"
							>
								<Plus className="w-4 h-4" /> Content
							</button>
						)}

					<button
						type="button"
						onClick={() => setIsOpen(!isOpen)}
						className="text-slate-400"
					>
						{isOpen ? <ChevronUp /> : <ChevronDown />}
					</button>
				</div>
			</div>

			{isOpen && (
				<div className="p-5 flex flex-col gap-4">
					{lessonKind === "lecture" && status === "uploading" && (
						<VideoUploadingCard
							fileName={currentFileName}
							fileSize="Processing..."
							progress={uploadProgress}
							onCancel={() => {
								setStatus("selecting");
								setSelectingMode("menu");
							}}
						/>
					)}

					{lessonKind === "lecture" && status === "selecting" && (
						<>
							{selectingMode === "menu" && (
								<div className="grid grid-cols-1 md:max-w-sm mb-2 animate-in fade-in zoom-in-95">
									<button
										type="button"
										onClick={() =>
											setSelectingMode("video")
										}
										className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800/60 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-none hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-slate-800 transition-all group"
									>
										<Video className="text-slate-700 dark:text-slate-200 mb-2 w-10 h-10 group-hover:scale-110 transition-transform" />
										<span className="text-sm font-bold text-slate-800 dark:text-slate-100">
											Video
										</span>
										<span className="text-xs text-slate-500 mt-1 text-center">
											Upload or choose from library
										</span>
									</button>
								</div>
							)}

							{selectingMode === "video" && (
								<SelectLectureVideo
									onClose={() => {
										if (uploadedFile) {
											setStatus("completed");
										}
										setSelectingMode("menu");
									}}
									onUploadFile={executeUpload}
									onSelectAsset={handleSelectFromLibrary}
									onRemoveAsset={handleRemoveFromLibrary}
								/>
							)}
						</>
					)}

					{lessonKind === "lecture" &&
						status === "completed" &&
						uploadedFile && (
							<LectureMainAsset
								file={uploadedFile}
								lectureId={lecture.id}
								onEdit={() => {
									setStatus("selecting");
									setSelectingMode("video");
								}}
								onRemove={() => {
									setUploadedFile(null);
									setStatus("idle");
								}}
							/>
						)}

					{lessonKind === "quiz" && (
						<InlineQuizEditor
							quizId={lecture.id}
							onTitleChange={(newTitle) => setQuizTitle(newTitle)}
							onDescriptionChange={(newDesc) =>
								setQuizDescription(newDesc)
							}
						/>
					)}

					{lessonKind === "lecture" && (
						<div className="flex flex-col gap-3 mt-4">
							<button
								type="button"
								className="flex items-center gap-2 px-5 py-2 border border-blue-200 dark:border-slate-700 rounded-none text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 font-bold text-sm shadow-sm w-fit"
							>
								<Plus className="w-5 h-5" /> Description
							</button>
							<button
								type="button"
								className="flex items-center gap-2 px-5 py-2 border border-blue-200 dark:border-slate-700 rounded-none text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 font-bold text-sm shadow-sm w-fit"
							>
								<Plus className="w-5 h-5" /> Resources
							</button>
						</div>
					)}
				</div>
			)}
		</div>
	);
};

export default CurriculumLesson;

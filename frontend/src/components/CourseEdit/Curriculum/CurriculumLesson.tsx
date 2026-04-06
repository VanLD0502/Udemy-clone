import React, { useRef, useState } from "react";
import {
	Plus,
	CheckCircle2,
	ChevronUp,
	ChevronDown,
	Video,
} from "lucide-react";
import api from "@/lib/axios";
import axios from "axios";
import type { Asset, Lecture } from "@/types/course";
import { useParams } from "react-router-dom";
import { BaseStoreUrl } from "@/lib/storeApi";
import type { UploadedFile } from "./LectureMainAsset";
import VideoUploadingCard from "./VideoLoadingCard";
import LectureMainAsset from "./LectureMainAsset";
import SelectLectureVideo from "./SelectLectureVideo";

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

	const [isOpen, setIsOpen] = useState(true);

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

	const [uploadedFile, setUploadedFile] = useState<UploadedFile>(
		lecture.asset as unknown as UploadedFile,
	);

	const [quizTitle, setQuizTitle] = useState(lecture.title ?? "");
	const [quizDescription, setQuizDescription] = useState(
		lecture.description ?? "",
	);

	const uploadSingle = async (file: File) => {
		const response = await api.post("/media/init", {
			bucketName: "video",
			contentType: file.type,
		});

		const { url, fields } = response.data;

		const formData = new FormData();
		Object.entries(fields).forEach(([key, value]) =>
			formData.append(key, value as string),
		);
		formData.append("file", file);

		await axios.post(url, formData, {
			onUploadProgress: (progressEvent) => {
				const now = Date.now();
				const total = progressEvent.total || file.size;
				const percent = Math.round(
					(progressEvent.loaded * 100) / total,
				);

				if (now - lastUpdateRef.current > 100 || percent === 100) {
					setUploadProgress(percent);
					lastUpdateRef.current = now;
				}
			},
		});

		return fields["key"] as string;
	};

	const uploadMultipart = async (file: File) => {
		let createdDate = new Date().toUTCString();

		const initRes = await api.post("/assets/multipart/init", {
			method: "POST",
			bucketName: "videos",
			contentType: file.type,
			xAmzAcl: "public-read",
			createdDate,
		});

		const { key, signature } = initRes.data as {
			key: string;
			signature: string;
		};

		const xmlString = await axios
			.post(`${BaseStoreUrl}/videos/${key}?uploads`, null, {
				headers: {
					Authorization: `AWS admin:${signature}`,
					"x-amz-date": createdDate,
					"x-amz-acl": "public-read",
					"Content-Type": file.type,
				},
			})
			.then((res) => res.data as string);

		const parser = new DOMParser();
		const xmlDoc = parser.parseFromString(xmlString, "text/xml");
		const uploadId =
			xmlDoc.getElementsByTagName("UploadId")[0]?.textContent;

		if (!uploadId) throw new Error("Missing UploadId");

		const totalParts = Math.ceil(file.size / CHUNK_SIZE);
		const completedParts: { PartNumber: number; ETag: string }[] = [];

		for (let i = 0; i < totalParts; i++) {
			const partNumber = i + 1;
			const start = i * CHUNK_SIZE;
			const end = Math.min(start + CHUNK_SIZE, file.size);
			const chunk = file.slice(start, end);

			createdDate = new Date().toUTCString();

			const signRes = await api.post("/assets/multipart/init", {
				method: "PUT",
				bucketName: "videos",
				objectKey: key,
				uploadId,
				partNumber,
				createdDate,
			});

			const { signature: partSignature } = signRes.data as {
				signature: string;
			};

			const uploadRes = await axios.put(
				`${BaseStoreUrl}/videos/${key}?partNumber=${partNumber}&uploadId=${uploadId}`,
				chunk,
				{
					headers: {
						Authorization: `AWS admin:${partSignature}`,
						"x-amz-date": createdDate,
						"Content-Type": "application/octet-stream",
					},
					onUploadProgress: (progressEvent) => {
						const uploadedBytes = start + progressEvent.loaded;
						const percent = Math.round(
							(uploadedBytes * 100) / file.size,
						);
						setUploadProgress(percent);
					},
				},
			);

			const etag = uploadRes.headers["etag"];
			if (!etag) throw new Error("Missing ETag");

			completedParts.push({
				PartNumber: partNumber,
				ETag: String(etag).replace(/"/g, ""),
			});
		}

		await api.post("/assets/multipart/complete", {
			objectKey: key,
			bucketName: "videos",
			uploadId,
			parts: completedParts,
		});

		return key;
	};

	const executeUpload = async (file: File) => {
		try {
			setCurrentFileName(file.name);
			setStatus("uploading");
			setUploadProgress(0);
			lastUpdateRef.current = Date.now();

			const key =
				file.size > 15 * 1024 * 1024
					? await uploadMultipart(file)
					: await uploadSingle(file);

			const asset: Asset = await api
				.post("/assets/video", { key, name: file.name })
				.then((res) => res.data);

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

			setStatus("completed");
			setSelectingMode("menu");
		} catch (error) {
			console.error("Upload failed:", error);
			alert("Có lỗi xảy ra khi tải video lên!");
			setStatus("selecting");
			setSelectingMode("menu");
		}
	};

	const handleReplace = (_fileId: string, newFile: File) => {
		executeUpload(newFile);
	};

	const handleSelectFromLibrary = async (asset: {
		id: string;
		title: string;
		assetType?: string;
		status?: string;
		createdAt?: string;
	}) => {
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

		setStatus("completed");
		setSelectingMode("menu");
	};

	const saveQuiz = async () => {
		const t = quizTitle.trim();
		if (!t) {
			alert("Nhập tên quiz");
			return;
		}
		try {
			await api.patch(`/courses/${courseId}/lectures/${lecture.id}`, {
				title: t,
				description: quizDescription.trim() || null,
				kind: "quiz",
			});
			setStatus("completed");
		} catch (e) {
			console.error(e);
			alert("Không lưu được quiz");
		}
	};

	const headerKind = lessonKind === "quiz" ? "Quiz" : "Lecture";
	const lectureDone = uploadedFile?.status === "Success";
	const quizDone =
		lessonKind === "quiz" &&
		status === "completed" &&
		Boolean(quizTitle.trim());

	return (
		<div className="w-full border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900 mb-4 shadow-sm">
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
					<h3 className="text-[15px] font-bold text-slate-700 dark:text-slate-100 truncate">
						{headerKind} {order}:{" "}
						<span className="ml-1 text-slate-500 dark:text-slate-400 font-medium">
							{lessonKind === "quiz"
								? quizTitle || lecture.title
								: lecture.title}
						</span>
					</h3>
				</div>

				<div className="flex items-center gap-3 shrink-0">
					{(status === "idle" || status === "selecting") && (
						<button
							type="button"
							onClick={() => {
								setStatus(
									status === "selecting"
										? "idle"
										: "selecting",
								);
								setSelectingMode("menu");
							}}
							className="flex items-center gap-1 px-4 py-1.5 border border-blue-200 dark:border-blue-900 rounded-lg text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-950/70 font-bold text-sm transition-all"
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
										className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800/60 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-slate-800 transition-all group"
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
									onClose={() => setSelectingMode("menu")}
									onUploadFile={executeUpload}
									onSelectAsset={handleSelectFromLibrary}
								/>
							)}
						</>
					)}

					{lessonKind === "lecture" &&
						status === "completed" &&
						uploadedFile && (
							<LectureMainAsset
								file={uploadedFile}
								onReplace={handleReplace}
							/>
						)}

					{lessonKind === "quiz" &&
						(status === "selecting" || status === "idle") && (
							<div className="rounded-xl border border-violet-100 dark:border-violet-900/50 bg-violet-50/40 dark:bg-violet-950/20 p-4 max-w-xl flex flex-col gap-3">
								<label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
									Quiz title
								</label>
								<input
									className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-900"
									value={quizTitle}
									onChange={(e) =>
										setQuizTitle(e.target.value)
									}
								/>
								<label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
									Description
								</label>
								<textarea
									className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm min-h-[100px] bg-white dark:bg-slate-900"
									value={quizDescription}
									onChange={(e) =>
										setQuizDescription(e.target.value)
									}
								/>
								<button
									type="button"
									onClick={() => void saveQuiz()}
									className="self-start px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-bold hover:bg-violet-700"
								>
									Save quiz
								</button>
							</div>
						)}

					{lessonKind === "quiz" && status === "completed" && (
						<div className="rounded-xl border border-violet-100 dark:border-violet-900/50 bg-violet-50/30 dark:bg-violet-950/25 p-4 text-sm text-slate-700 dark:text-slate-200">
							<p className="font-bold text-violet-900 dark:text-violet-200 mb-1">
								{quizTitle}
							</p>
							{quizDescription ? (
								<p className="whitespace-pre-wrap text-slate-600 dark:text-slate-300">
									{quizDescription}
								</p>
							) : (
								<p className="text-slate-400 italic">
									No description
								</p>
							)}
						</div>
					)}

					<div className="flex flex-col gap-3">
						<button
							type="button"
							className="flex items-center gap-2 px-5 py-2 border border-blue-200 dark:border-slate-700 rounded-xl text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 font-bold text-sm shadow-sm w-fit"
						>
							<Plus className="w-5 h-5" /> Description
						</button>
						<button
							type="button"
							className="flex items-center gap-2 px-5 py-2 border border-blue-200 dark:border-slate-700 rounded-xl text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 font-bold text-sm shadow-sm w-fit"
						>
							<Plus className="w-5 h-5" /> Resources
						</button>
					</div>
				</div>
			)}
		</div>
	);
};

export default CurriculumLesson;

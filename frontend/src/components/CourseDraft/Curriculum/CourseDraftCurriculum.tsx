import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { PlusSquare, Loader2 } from "lucide-react";
import api from "@/lib/axios";
import CourseDraftHeader from "../CourseDraftHeader";

// Định nghĩa các loại Class mà Backend trả về
export type CurriculumClass = "chapter" | "lecture" | "quiz";

/**
 * Base Interface tương ứng với CurriculumItem Entity ở Backend
 */
interface BaseCurriculumItem {
	id: number;
	courseId: number;
	title: string;
	description: string;
	// Hai trường meta do Handler của bạn tự thêm vào
	class: CurriculumClass;
	objectIndex: number;
}

/**
 * Chapter không có thuộc tính riêng ngoài Base
 */
export interface ChapterItem extends BaseCurriculumItem {
	class: "chapter";
}

/**
 * Lecture tương ứng với class Lecture : CurriculumItem
 */
export interface LectureItem extends BaseCurriculumItem {
	class: "lecture";
	assetId?: number | null;
	isPreview: boolean;
	isDownloadable: boolean;
	// Bạn có thể thêm asset và resources vào đây nếu sau này cần dùng
}

/**
 * Quiz tương ứng với class Quiz : CurriculumItem
 */
export interface QuizItem extends BaseCurriculumItem {
	class: "quiz";
	durationInMinutes: number;
	passPercent: number;
	numberOfQuestions: number;
	isPreview: boolean;
}

export type CurriculumType = ChapterItem | LectureItem | QuizItem;

interface ChapterGroup {
	chapter: ChapterItem | null;
	items: Array<LectureItem | QuizItem>;
}

const CourseDraftCurriculum = () => {
	const { courseId = "" } = useParams();

	const [curriculumItems, setCurriculumItems] = useState<CurriculumType[]>(
		[],
	);
	const [loading, setLoading] = useState(true);

	const [isAddingChapter, setIsAddingChapter] = useState(false);
	const [newChapterTitle, setNewChapterTitle] = useState("");

	// --- Fetch Data ---
	useEffect(() => {
		const fetchCurriculum = async () => {
			try {
				// Giả định endpoint mới trả về flat array { data: CurriculumType[] }
				const response = await api.get(
					`/course-drafts/${courseId}/curriculum`,
				);
				setCurriculumItems(response.data.data || []);
			} catch (error) {
				console.error("Failed to fetch:", error);
			} finally {
				setLoading(false);
			}
		};
		fetchCurriculum();
	}, [courseId]);

	// --- 2. THUẬT TOÁN GOM NHÓM (Cực kỳ quan trọng) ---
	// Biến mảng phẳng thành các cụm Chapter -> [Lecture, Quiz]
	const groupedCurriculum = useMemo(() => {
		const groups: ChapterGroup[] = [];
		let currentGroup: ChapterGroup | null = null;

		curriculumItems.forEach((item) => {
			if (item.class === "chapter") {
				currentGroup = { chapter: item, items: [] };
				groups.push(currentGroup);
			} else if (item.class === "lecture" || item.class === "quiz") {
				// Nếu chưa có chapter nào mà đã có bài học (dữ liệu rác/lỗi), tự tạo nhóm null
				if (!currentGroup) {
					currentGroup = { chapter: null, items: [] };
					groups.push(currentGroup);
				}
				currentGroup.items.push(item);
			}
		});

		return groups;
	}, [curriculumItems]);

	// --- API Handlers ---
	const handleAddChapter = async () => {
		if (!newChapterTitle.trim()) return;
		try {
			// Cập nhật endpoint theo chuẩn mới
			const response = await api.post(
				`/courses/${courseId}/curriculum/chapters`,
				{
					title: newChapterTitle,
				},
			);
			const newChapter: ChapterItem = response.data; // FE nhận thẳng object mới

			// Push thẳng vào mảng phẳng
			setCurriculumItems((prev) => [...prev, newChapter]);

			setNewChapterTitle("");
			setIsAddingChapter(false);
		} catch (e) {
			console.error(e);
		}
	};

	if (loading)
		return (
			<div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-[#0b1120]">
				<Loader2 className="h-8 w-8 animate-spin text-primary" />
			</div>
		);

	return (
		<main className="flex-1 overflow-y-auto pt-12 bg-slate-50 dark:bg-[#0b1120] pb-20">
			<div className="max-w-5xl mx-auto flex flex-col gap-8 px-4">
				<CourseDraftHeader
					title="Course Curriculum"
					description="Organize your chapters, lectures, and quizzes."
					needSaveButton={false}
				/>

				<div className="flex flex-col gap-6">
					{/* Render theo Group */}
					{groupedCurriculum.map((group, index) => {
						const chapterId = group.chapter
							? group.chapter.id
							: `orphan-${index}`;

						return (
							<div
								key={chapterId}
								className="border p-4 mb-4 bg-white rounded-lg"
							>
								{/* Tạm thời render text chay để bạn thấy cấu trúc */}
								<h2 className="font-bold text-lg mb-2">
									{group.chapter
										? `Chương ${group.chapter.objectIndex}: ${group.chapter.title}`
										: "Bài học chưa phân chương"}
								</h2>

								<div className="pl-4 border-l-2 ml-2 space-y-2">
									{group.items.map((item) => (
										<div
											key={item.id}
											className="p-2 bg-slate-100 rounded"
										>
											{item.class === "lecture" &&
												`📖 Bài ${item.objectIndex}: ${item.title}`}
											{item.class === "quiz" &&
												`🧩 Trắc nghiệm ${item.objectIndex}: ${item.title}`}
										</div>
									))}
								</div>
							</div>
						);
					})}

					{/* Add Chapter UI (Đổi tên từ Section) */}
					{isAddingChapter ? (
						<div className="bg-white dark:bg-slate-900 border-2 border-primary rounded-xl p-6 flex flex-col gap-4 shadow-lg animate-in slide-in-from-bottom-2">
							<input
								autoFocus
								className="w-full bg-transparent border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
								placeholder="Tên chương mới..."
								value={newChapterTitle}
								onChange={(e) =>
									setNewChapterTitle(e.target.value)
								}
								onKeyDown={(e) => {
									if (e.key === "Enter") handleAddChapter();
									if (e.key === "Escape")
										setIsAddingChapter(false);
								}}
							/>
							<div className="flex justify-end gap-3">
								<button
									onClick={() => setIsAddingChapter(false)}
									className="px-6 py-2 text-slate-500 font-bold"
								>
									Hủy
								</button>
								<button
									onClick={handleAddChapter}
									className="px-6 py-2 rounded-lg font-bold text-white bg-primary"
								>
									Lưu Chương
								</button>
							</div>
						</div>
					) : (
						<button
							onClick={() => setIsAddingChapter(true)}
							className="flex items-center justify-center gap-2 w-full py-5 border-2 border-dashed border-slate-300 rounded-xl font-bold hover:border-primary hover:text-primary transition-all group"
						>
							<PlusSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
							<span>Thêm Chương Mới (Chapter)</span>
						</button>
					)}
				</div>
			</div>
		</main>
	);
};

export default CourseDraftCurriculum;

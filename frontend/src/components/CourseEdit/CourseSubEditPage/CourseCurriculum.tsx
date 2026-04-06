import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PlusSquare, Loader2, Eye } from "lucide-react";
import api from "@/lib/axios";
import CourseHeader from "../Utils/CourseHeader";
import {
	buildCurriculumTree,
	type Chapter,
	type FlatCurriculumItem,
	type Lecture,
} from "@/types/course";
import CurriculumChapter, {
	type NewLessonKind,
} from "../Curriculum/CurriculumChapter";
import RuleTooltip from "@/components/Utils/RuleTooltip";
import type { a } from "node_modules/framer-motion/dist/types.d-a9pt5qxk";

const instructorRules = [
	"Dung lượng mỗi video tối đa là 500 MB (định dạng .mp4, .mov).",
	"Độ phân giải tối thiểu nên là 720p (HD) để đảm bảo trải nghiệm học tập.",
	"Video nên có âm thanh rõ ràng, không lẫn tạp âm quá lớn.",
	"Hình thu nhỏ (Thumbnail) của bài giảng nên đồng nhất với nội dung.",
	"Mẹo: Những bài giảng đầu tiên cực kỳ quan trọng để giữ chân học viên!",
];

const CourseCurriculum = () => {
	const { courseId = "" } = useParams();
	const navigate = useNavigate();
	const [curriculumItems, setCurriculumItems] = useState<
		FlatCurriculumItem[]
	>([]);
	const [loading, setLoading] = useState(true);

	const [isAddingChapter, setIsAddingChapter] = useState(false);
	const [newChapterTitle, setNewChapterTitle] = useState("");

	const handlePreview = () => {
		navigate(`/courses/${courseId}/preview`);
	};

	const uploadCurriculumItem = async (items: FlatCurriculumItem[]) => {
		try {
			const requestData = items.map((item) => ({
				id: item.id,
				class: item.class,
			}));

			await api.put(
				`/courses/${courseId}/instructor-curriculum-items`,
				requestData,
			);
		} catch (error) {
			console.error("Failed to sync curriculum:", error);
			// Có thể thêm thông báo Toast ở đây để người dùng biết lưu thất bại
		}
	};
	// --- Fetch Data ---
	useEffect(() => {
		const fetchCurriculum = async () => {
			try {
				// Giả định endpoint mới trả về flat array { data: CurriculumType[] }
				const response = await api.get(
					`/courses/${courseId}/curriculum-items`,
				);

				console.log("Raw curriculum items from BE:", response.data);
				setCurriculumItems(response.data || []);

				buildCurriculumTree(response.data || []);
			} catch (error) {
				if ((error as any).response?.status === 403) {
					navigate("/forbidden");
				}
				console.error("Failed to fetch:", error);
			} finally {
				setLoading(false);
			}
		};
		fetchCurriculum();
	}, [courseId]);

	const handleAddChapter = async () => {
		if (!newChapterTitle.trim()) return;
		try {
			// Cập nhật endpoint theo chuẩn mới
			const response = await api.post(`/courses/${courseId}/chapters`, {
				title: newChapterTitle,
			});
			const newChapter: Chapter = response.data; // FE nhận thẳng object mới

			// Push thẳng vào mảng phẳng
			// setCurriculumItems((prev) => [...prev, newChapter]);

			const updatedItems = [
				...curriculumItems,
				{
					...newChapter,
					class: "chapter",
				},
			];
			await uploadCurriculumItem(updatedItems as FlatCurriculumItem[]);

			setCurriculumItems(updatedItems as FlatCurriculumItem[]);
			setNewChapterTitle("");
			setIsAddingChapter(false);
		} catch (e) {
			console.error(e);
		}
	};

	const curriculumTree = useMemo(() => {
		return buildCurriculumTree(curriculumItems);
	}, [curriculumItems]);

	const handleAddLesson = async (
		kind: NewLessonKind,
		title: string,
		description?: string,
	) => {
		if (kind == "lecture") {
			try {
				const response = await api.post(
					`/courses/${courseId}/lectures`,
					{
						title,
					},
				);

				const lecture: Lecture = response.data;

				const updatedItems = [
					...curriculumItems,
					{
						...lecture,
						class: "lecture",
					},
				];
				await uploadCurriculumItem(
					updatedItems as FlatCurriculumItem[],
				);

				setCurriculumItems(updatedItems as FlatCurriculumItem[]);
			} catch (error) {
				console.error("Failed to add lecture:", error);
			}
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
			<div className="max-w-5xl mx-auto flex flex-col">
				<CourseHeader
					title="Course Curriculum"
					description="Organize your chapters, lectures, and quizzes."
					actions={
						<>
							<RuleTooltip
								rules={instructorRules}
								title="Chương trình giảng dạy"
								side="bottom-left"
							/>
							<button
								onClick={() =>
									window.open(
										`/courses/${courseId}/preview`,
										"_blank",
									)
								}
								className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-primary bg-primary/10 hover:bg-primary/20 transition-all active:scale-95 border border-primary/20"
							>
								<Eye size={18} />
								<span className="hidden sm:inline">
									Preview
								</span>
							</button>
							{/* Code nút preview ở đây */}
						</>
					}
				/>

				<div className="flex flex-col gap-6">
					{curriculumTree.map((item, index) => (
						<CurriculumChapter
							key={item.id}
							chapter={item}
							lectures={
								item.children.filter(
									(child) => child.class === "lecture",
								) as any[]
							}
							onAddLesson={handleAddLesson}
							order={index + 1}
						/>
					))}

					{/* Add Chapter UI */}
					{isAddingChapter ? (
						<div className="bg-white dark:bg-slate-900 border-2 border-primary rounded-xl p-6 flex flex-col gap-4 shadow-lg animate-in slide-in-from-bottom-2">
							<input
								autoFocus
								className="w-full bg-transparent border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
								placeholder="New Chapter Title"
								value={newChapterTitle}
								onChange={(e) =>
									setNewChapterTitle(e.target.value)
								}
								onKeyDown={(e) =>
									e.key === "Enter"
										? handleAddChapter()
										: e.key === "Escape" &&
											setIsAddingChapter(false)
								}
							/>
							<div className="flex justify-end gap-3">
								<button
									onClick={() => setIsAddingChapter(false)}
									className="px-6 py-2 text-slate-500 font-bold"
								>
									Cancel
								</button>
								<button
									onClick={handleAddChapter}
									className="px-6 py-2 rounded-lg font-bold text-white bg-primary hover:bg-primary/90 transition-all"
								>
									Save Chapter
								</button>
							</div>
						</div>
					) : (
						<button
							onClick={() => setIsAddingChapter(true)}
							className="flex items-center justify-center gap-2 w-full py-5 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-slate-500 font-bold hover:border-primary hover:text-primary transition-all group"
						>
							<PlusSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
							<span>Add New Chapter</span>
						</button>
					)}
				</div>
			</div>
		</main>
	);
};

export default CourseCurriculum;

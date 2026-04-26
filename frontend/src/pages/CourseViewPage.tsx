import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "@/lib/axios";
import {
	buildCurriculumTree,
	type FlatCurriculumItem,
	type Lecture,
	CurriculumItemClass,
} from "@/types/course";
import CourseContent from "@/components/Course/CourseContent";
import CourseViewMainLayout from "@/components/CourseReview/CourseViewMainLayout";
import { Loader2, VideoOff } from "lucide-react";

// --- HELPERS ---
function getFirstLecture(flatItems: FlatCurriculumItem[]): Lecture | undefined {
	if (!flatItems || flatItems.length === 0) return undefined;

	const tree = buildCurriculumTree(flatItems);
	for (const chapter of tree) {
		for (const item of chapter.children) {
			if (item.class === CurriculumItemClass.LECTURE) {
				return item as Lecture;
			}
		}
	}
	return undefined;
}

// --- Empty / No-lectures fallback ---
const NoLecturesFallback = () => (
	<div className="flex h-screen w-full flex-col items-center justify-center gap-6 bg-slate-50 dark:bg-[#0b1120]">
		<div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-200/80 dark:bg-slate-800">
			<VideoOff className="h-10 w-10 text-slate-400 dark:text-slate-500" />
		</div>
		<div className="flex flex-col items-center gap-2 text-center">
			<h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">
				Không thể xem trước khóa học
			</h2>
			<p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
				Khóa học hiện chưa có bài giảng nào. Vui lòng thêm ít nhất một
				bài giảng trong phần Curriculum trước khi xem trước.
			</p>
		</div>
	</div>
);

// --- Loading spinner ---
const FullPageSpinner = () => (
	<div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-[#0b1120]">
		<Loader2 className="h-8 w-8 animate-spin text-primary" />
	</div>
);

// --- MAIN COMPONENT ---
const CourseViewPage = () => {
	// 1. Router Hooks
	const { courseId = "", lectureId: lectureIdParam } = useParams<{
		courseId: string;
		lectureId?: string;
	}>();
	const navigate = useNavigate();

	const [loading, setLoading] = useState<boolean>(true);
	const [flatItems, setFlatItems] = useState<FlatCurriculumItem[]>([]);

	const firstLecture = useMemo(() => getFirstLecture(flatItems), [flatItems]);

	const activeLectureId = useMemo(() => {
		return lectureIdParam
			? Number(lectureIdParam)
			: firstLecture?.id
				? Number(firstLecture.id)
				: null;
	}, [lectureIdParam, firstLecture]);

	const currentLecture = useMemo(() => {
		if (!activeLectureId || flatItems.length === 0) return null;

		console.log(
			"currentLecture:",
			flatItems.find(
				(item) =>
					item.class === CurriculumItemClass.LECTURE &&
					Number(item.id) === activeLectureId,
			),
		);
		return (
			(flatItems.find(
				(item) =>
					item.class === CurriculumItemClass.LECTURE &&
					Number(item.id) === activeLectureId,
			) as Lecture) || null
		);
	}, [flatItems, activeLectureId]);

	// --- Fetch curriculum ---
	useEffect(() => {
		if (!courseId) {
			setLoading(false);
			return;
		}

		const controller = new AbortController();

		const fetchCourseItems = async () => {
			setLoading(true);
			try {
				const res = await api.get(
					`/courses/${courseId}/curriculum-items`,
					{
						signal: controller.signal,
					},
				);
				setFlatItems(res.data ?? []);
			} catch (error: any) {
				if (error.name !== "CanceledError") {
					console.error("Failed to fetch curriculum items:", error);
					setFlatItems([]);
				}
			} finally {
				setLoading(false);
			}
		};

		fetchCourseItems();

		return () => {
			controller.abort();
		};
	}, [courseId]);

	// --- Deep-link: nếu chưa có lectureId trên URL → redirect đến lecture đầu ---
	useEffect(() => {
		if (loading || !courseId || flatItems.length === 0) return;

		if (!lectureIdParam && firstLecture?.id) {
			navigate(
				`/courses/${courseId}/preview/lecture/${firstLecture.id}`,
				{ replace: true },
			);
		}
	}, [
		loading,
		courseId,
		flatItems.length,
		lectureIdParam,
		firstLecture,
		navigate,
	]);

	const handleSelectLecture = (id: number) => {
		navigate(`/courses/${courseId}/preview/lecture/${id}`);
	};

	const handleSelectQuiz = (id: number) => {
		window.open(`/course/quiz/${id}`, "_blank");
	};

	// --- Render States ---

	// 1. Đang loading
	if (loading) {
		return <FullPageSpinner />;
	}

	// 2. Load xong nhưng không có lecture nào
	if (!firstLecture) {
		return <NoLecturesFallback />;
	}

	console.log("re-render: ", activeLectureId);
	// 3. Có curriculum + lecture, render bình thường
	return (
		<main className="flex flex-1 flex-col overflow-hidden lg:flex-row">
			{/* Vùng Video chính */}
			<div className="flex min-h-0 min-w-0 flex-[7] basis-0 flex-col overflow-hidden border-b border-slate-200 dark:border-slate-800 lg:border-b-0 lg:border-r">
				{currentLecture ? (
					<CourseViewMainLayout lecture={currentLecture} />
				) : (
					<FullPageSpinner />
				)}
			</div>

			{/* Vùng Mục lục khóa học */}
			<div className="flex min-h-0 min-w-0 flex-[3] basis-0 flex-col overflow-y-auto bg-slate-50 dark:bg-[#0b1120]">
				<CourseContent
					flatItems={flatItems}
					loading={loading}
					activeLectureId={activeLectureId!}
					onSelectLecture={handleSelectLecture}
					onSelectQuiz={handleSelectQuiz}
				/>
			</div>
		</main>
	);
};

export default CourseViewPage;

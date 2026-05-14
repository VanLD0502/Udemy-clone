import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "@/shared/lib/axios";
import {
	buildCurriculumTree,
	type FlatCurriculumItem,
	type Lecture,
	CurriculumItemClass,
} from "@/features/common/types/course";
import CourseViewMainLayout from "@/features/courses/components/CourseReview/CourseViewMainLayout";
import { Loader2, VideoOff, ShieldAlert } from "lucide-react";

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
	const [course, setCourse] = useState<any>(null);
	const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);

	const firstLecture = useMemo(() => getFirstLecture(flatItems), [flatItems]);

	const isUnderMaintenance = useMemo(() => {
		if (!course?.maintenanceStartTime) return false;
		const start = new Date(course.maintenanceStartTime);
		const now = new Date();
		const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
		return now >= start && now <= end;
	}, [course]);

	const hasUpcomingMaintenance = useMemo(() => {
		if (!course?.maintenanceStartTime) return false;
		const start = new Date(course.maintenanceStartTime);
		const now = new Date();
		return now < start;
	}, [course]);

	const activeLectureId = useMemo(() => {
		return lectureIdParam
			? Number(lectureIdParam)
			: firstLecture?.id
				? Number(firstLecture.id)
				: null;
	}, [lectureIdParam, firstLecture]);

	const currentLecture = useMemo(() => {
		if (!activeLectureId || flatItems.length === 0) return null;

		return (
			(flatItems.find(
				(item) =>
					item.class === CurriculumItemClass.LECTURE &&
					Number(item.id) === activeLectureId,
			) as Lecture) || null
		);
	}, [flatItems, activeLectureId]);

	// --- Fetch curriculum and course info ---
	useEffect(() => {
		if (!courseId) {
			setLoading(false);
			return;
		}

		const controller = new AbortController();

		const fetchData = async () => {
			setLoading(true);
			try {
				const [curriculumRes, courseRes] = await Promise.all([
					api.get(`/courses/${courseId}/curriculum-items`, {
						signal: controller.signal,
					}),
					api.get(`/courses/${courseId}`, {
						signal: controller.signal,
					}),
				]);
				setFlatItems(curriculumRes.data ?? []);
				setCourse(courseRes.data);
			} catch (error: any) {
				if (error.name !== "CanceledError") {
					console.error("Failed to fetch data:", error);
				}
			} finally {
				setLoading(false);
			}
		};

		fetchData();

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

	// 1. Đang loading
	if (loading) {
		return <FullPageSpinner />;
	}

	// 2. Load xong nhưng không có lecture nào
	if (!firstLecture) {
		return <NoLecturesFallback />;
	}

	// 3. Có curriculum + lecture, render bình thường
	return (
		<div className="flex flex-col min-h-screen bg-white dark:bg-[#0b1120]">
			{hasUpcomingMaintenance && (
				<div className="bg-amber-500 text-white px-4 py-2 flex items-center justify-center gap-3 text-sm font-bold animate-in slide-in-from-top duration-500">
					<ShieldAlert size={18} />
					<span>
						Lịch bảo trì: Khóa học sẽ được cập nhật vào{" "}
						{new Date(course.maintenanceStartTime).toLocaleString()}
						. Khóa học sẽ tạm đóng trong 24h kể từ thời điểm đó.
					</span>
				</div>
			)}

			<main className="flex flex-1 relative">
				{isUnderMaintenance && (
					<div className="absolute inset-0 z-[100] bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 text-white animate-in fade-in duration-700">
						<div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mb-6 border border-amber-500/50">
							<ShieldAlert size={40} className="text-amber-500" />
						</div>
						<h2 className="text-3xl font-black mb-4 uppercase tracking-tighter">
							Hệ thống đang bảo trì
						</h2>
						<p className="max-w-md text-slate-300 font-medium leading-relaxed mb-8">
							Khóa học này đang trong quá trình cập nhật nội dung
							giáo trình mới. Chúng tôi sẽ sớm mở lại sau khi hoàn
							tất (dự kiến trong vòng 24h).
						</p>
						<div className="flex gap-4">
							<button
								onClick={() => navigate(-1)}
								className="px-6 py-2.5 bg-white text-slate-900 rounded-lg font-bold text-sm hover:bg-slate-100 transition-all"
							>
								Quay lại
							</button>
							<button
								onClick={() => window.location.reload()}
								className="px-6 py-2.5 border border-white/20 rounded-lg font-bold text-sm hover:bg-white/10 transition-all"
							>
								Tải lại trang
							</button>
						</div>
					</div>
				)}

				<div className="flex-1 flex flex-col">
					{currentLecture ? (
						<CourseViewMainLayout
							lecture={currentLecture}
							course={course}
							isTheaterMode={isTheaterMode}
							onToggleTheater={() =>
								setIsTheaterMode(!isTheaterMode)
							}
							flatItems={flatItems}
							onSelectLecture={handleSelectLecture}
							onSelectQuiz={handleSelectQuiz}
						/>
					) : (
						<FullPageSpinner />
					)}
				</div>
			</main>
		</div>
	);
};

export default CourseViewPage;

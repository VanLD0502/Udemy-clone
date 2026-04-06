import { useEffect, useMemo, useState } from "react";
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
import React from "react";

/** Trùng với server phát HLS — chỉnh một chỗ nếu đổi host */
const VIDEO_ORIGIN = "http://localhost:9111";

function findFirstLectureId(flat: FlatCurriculumItem[]): string | undefined {
	const tree = buildCurriculumTree(flat);
	for (const ch of tree) {
		for (const c of ch.children) {
			if (c.class === CurriculumItemClass.LECTURE) {
				return String((c as Lecture).id);
			}
		}
	}
	return undefined;
}

const CourseViewPage = () => {
	const { courseId = "", lectureId: lectureIdParam } = useParams<{
		courseId: string;
		lectureId?: string;
	}>();
	const navigate = useNavigate();

	const [loading, setLoading] = useState(true);
	const [flatItems, setFlatItems] = useState<FlatCurriculumItem[]>([]);

	useEffect(() => {
		if (!courseId) {
			setLoading(false);
			return;
		}
		let cancelled = false;
		(async () => {
			try {
				const res = await api.get(
					`/courses/${courseId}/curriculum-items`,
				);
				if (!cancelled) setFlatItems(res.data ?? []);
			} catch (e) {
				console.error(e);
				if (!cancelled) setFlatItems([]);
			} finally {
				if (!cancelled) setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [courseId]);

	const firstLectureId = useMemo(
		() => findFirstLectureId(flatItems),
		[flatItems],
	);

	const activeLectureId = lectureIdParam ?? firstLectureId;

	// Deep link: chưa có lecture trên URL → gắn lecture đầu
	useEffect(() => {
		if (loading || !courseId || !flatItems.length) return;
		if (!lectureIdParam && firstLectureId) {
			navigate(`/courses/${courseId}/lecture/${firstLectureId}`, {
				replace: true,
			});
		}
	}, [
		loading,
		courseId,
		flatItems.length,
		lectureIdParam,
		firstLectureId,
		navigate,
	]);

	const masterUrl = activeLectureId
		? `${VIDEO_ORIGIN}/videos/${activeLectureId}/hls/master.m3u8`
		: "";

	const currentLecture = useMemo(() => {
		if (!activeLectureId) return null;
		const id = Number(activeLectureId);
		const item = flatItems.find(
			(i) =>
				i.class === CurriculumItemClass.LECTURE && Number(i.id) === id,
		);
		return (item as Lecture | undefined) ?? null;
	}, [flatItems, activeLectureId]);

	const handleSelectLecture = (id: number) => {
		navigate(`/courses/${courseId}/lecture/${id}`);
	};

	return (
		<main className="flex flex-1 flex-col overflow-hidden lg:flex-row">
			<div className="flex min-h-0 min-w-0 flex-[7] basis-0 flex-col overflow-hidden border-b border-slate-200 dark:border-slate-800 lg:border-b-0 lg:border-r">
				<CourseViewMainLayout
					masterUrl={masterUrl}
					videoTitle={currentLecture?.title ?? "Course Video"}
					videoId={activeLectureId}
				/>
			</div>

			<div className="flex min-h-0 min-w-0 flex-[3] basis-0 flex-col overflow-y-auto bg-slate-50 dark:bg-[#0b1120]">
				<CourseContent
					flatItems={flatItems}
					loading={loading}
					courseId={courseId}
					activeLectureId={activeLectureId}
					onSelectLecture={handleSelectLecture}
				/>
			</div>
		</main>
	);
};

export default CourseViewPage;

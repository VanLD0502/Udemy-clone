import type { CourseViewData } from "@/features/common/types/course";
import { Bell, Plus, Search } from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import api from "@/shared/lib/axios";
import { toast } from "sonner";
import InstructorCourseCard from "./InstructorCourseCard";

const CourseDashboard = () => {
	const navigate = useNavigate();
	const [rawCourses, setRawCourses] = React.useState<CourseViewData[]>([]);
	const [loading, setLoading] = useState(true);
	const handleCreateCourse = () => {
		navigate("/instructor/course/create/1");
	};
	const fetchCourses = React.useCallback(async () => {
		try {
			const response = await api.get(
				"/courses/instructor?page=1&pageSize=10",
			);
			setRawCourses(response.data ?? []);
		} catch (error) {
			console.error(
				"Error fetching courses for instructor dashboard:",
				error,
			);
			toast.error("Failed to load courses. Please try again later.");
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchCourses();
	}, [fetchCourses]);

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
			</div>
		);
	}

	const handleEditCourse = (id: string) => {
		navigate(`/instructor/course/${id}/manage/basic-info`);
	};

	return (
		<>
			{/* Header */}
			<div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-10 px-8 flex items-center justify-between">
				<div className="flex items-center flex-1 max-w-xl">
					<div className="relative w-full">
						<Search
							size={18}
							className="absolute left-3 top-1/2 -translate-y-1/4 text-slate-400"
						/>
						<input
							className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-primary text-sm"
							placeholder="Search your courses..."
							type="text"
						/>
					</div>
				</div>
				<div className="flex items-center gap-4">
					<button
						onClick={handleCreateCourse}
						className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-bold transition-all shadow-lg shadow-primary/20"
					>
						<Plus size={18} />
						<span>Create New Course</span>
					</button>
					<div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>
					<button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full relative">
						<Bell size={20} />
						<span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
					</button>
				</div>
			</div>

			{/* Content */}
			<div className="p-8">
				{/* Course List Render */}
				<div className="grid grid-cols-1 gap-4">
					{rawCourses.map((course) => (
						<InstructorCourseCard
							key={course.id}
							course={course}
							onEdit={handleEditCourse}
							onRefresh={fetchCourses}
						/>
					))}
				</div>
			</div>
		</>
	);
};

export default CourseDashboard;

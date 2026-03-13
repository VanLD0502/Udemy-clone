import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	GraduationCap,
	LayoutDashboard,
	MessageSquare,
	TrendingUp,
	Wrench,
	BookOpen,
	Settings,
	Search,
	Plus,
	PlusCircle,
	Bell,
} from "lucide-react";
// Đảm bảo interface Course và component đã được export đúng
import InstructorCourseCard from "./InstructorCourseCard";
import NavItem from "./InstructorNav";
import type { CourseViewData } from "@/types/course";
import api from "@/lib/axios";
import { toast } from "sonner";

const InstructorDashboard = () => {
	const navigate = useNavigate();
	const [rawCourses, setRawCourses] = React.useState<CourseViewData[]>([]);
	const [loading, setLoading] = useState(true);
	const handleCreateCourse = () => {
		navigate("/instructor/course/create/1");
	};

	useEffect(() => {
		const fetchData = async () => {
			try {
				const response = await api.get(
					"/courses/instructor?page=1&pageSize=10",
				);
				setLoading(false);
				console.log(
					"Fetched courses for instructor dashboard:",
					response,
				);
				setRawCourses(response.data ?? []);
				console.log("Courses set in state:", response.data);
			} catch (error) {
				console.error(
					"Error fetching courses for instructor dashboard:",
					error,
				);

				toast.error("Failed to load courses. Please try again later.");
			}
		};

		fetchData();
	}, []);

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
		<div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 font-display">
			<div className="flex min-h-screen">
				{/* Sidebar */}
				<aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col fixed h-full z-20">
					<div className="p-6 flex items-center gap-3">
						<div className="bg-primary p-2 rounded-lg text-white">
							<GraduationCap size={24} />
						</div>
						<h1 className="text-xl font-bold tracking-tight">
							EduLearn
						</h1>
					</div>

					<nav className="flex-1 px-4 space-y-1">
						<NavItem
							icon={<LayoutDashboard size={20} />}
							label="Courses"
							active
						/>
						<NavItem
							icon={<MessageSquare size={20} />}
							label="Communications"
						/>
						<NavItem
							icon={<TrendingUp size={20} />}
							label="Performance"
						/>
						<NavItem icon={<Wrench size={20} />} label="Tools" />
						<NavItem
							icon={<BookOpen size={20} />}
							label="Resources"
						/>
					</nav>

					<div className="p-4 border-t border-slate-200 dark:border-slate-800">
						<div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
							<div
								className="size-10 rounded-full bg-slate-200 dark:bg-slate-700 bg-cover bg-center"
								style={{
									backgroundImage:
										"url('https://api.dicebear.com/7.x/avataaars/svg?seed=Alex')",
								}}
							></div>
							<div className="flex-1 min-w-0">
								<p className="text-sm font-semibold truncate">
									Alex Johnson
								</p>
								<p className="text-xs text-slate-500 truncate">
									Senior Instructor
								</p>
							</div>
							<Settings size={18} className="text-slate-400" />
						</div>
					</div>
				</aside>

				<main className="ml-64 flex-1">
					{/* Header */}
					<header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-10 px-8 flex items-center justify-between">
						<div className="flex items-center flex-1 max-w-xl">
							<div className="relative w-full">
								<Search
									size={18}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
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
					</header>

					{/* Content */}
					<div className="p-8">
						<div className="mb-8">
							<h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
								My Courses
							</h2>
							<p className="text-slate-600 dark:text-slate-400">
								Manage, edit and track the performance of your
								educational content.
							</p>
						</div>

						{/* Course List Render */}
						<div className="grid grid-cols-1 gap-4">
							{rawCourses.map((course) => (
								<InstructorCourseCard
									key={course.id}
									course={course}
									onEdit={handleEditCourse}
								/>
							))}

							{/* Nút Create New Course Placeholder */}
							<div
								onClick={handleCreateCourse}
								className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center p-8 text-slate-400 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all cursor-pointer gap-3 w-full"
							>
								<PlusCircle size={32} />
								<p className="font-bold">Create New Course</p>
							</div>
						</div>
					</div>
				</main>
			</div>
		</div>
	);
};

export default InstructorDashboard;

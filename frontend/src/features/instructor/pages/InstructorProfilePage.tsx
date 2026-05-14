import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { instructorService } from "../service";
import Header from "@/shared/components/layouts/Header";
import CourseCard from "@/features/landing/components/CourseCard";
import CourseFooter from "@/features/courses/components/CourseFooter";
import UserAvatar from "@/features/auth/components/UserAvatar";
import { cn } from "@/shared/lib/utils";
import {
	Globe,
	Facebook,
	Linkedin,
	Instagram,
	Star,
	Users,
	MessageSquare,
	PlayCircle,
	ChevronRight,
	ChevronLeft,
} from "lucide-react";

const InstructorProfilePage = () => {
	const { id } = useParams<{ id: string }>();
	const [showFullBio, setShowFullBio] = useState(false);
	const [currentPage, setCurrentPage] = useState(1);
	const coursesPerPage = 6;

	const {
		data: profile,
		isLoading,
		error,
	} = useQuery({
		queryKey: ["instructor-profile", id],
		queryFn: () => instructorService.getInstructorProfile(id!),
		enabled: !!id,
	});

	if (isLoading) {
		return (
			<div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0f14] flex items-center justify-center relative overflow-hidden">
				<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/20 rounded-full blur-[100px] animate-pulse"></div>
				<div className="relative z-10 flex flex-col items-center gap-6">
					<div className="w-16 h-16 border-[6px] border-primary/20 border-t-primary rounded-full animate-spin shadow-2xl"></div>
					<div className="flex flex-col items-center gap-2">
						<span className="text-xl font-lexend font-black text-slate-900 dark:text-white tracking-widest uppercase">
							LearnSphere
						</span>
						<div className="h-1 w-12 bg-primary/20 rounded-full overflow-hidden">
							<div className="h-full bg-primary w-1/2 animate-shimmer"></div>
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (error || !profile) {
		return (
			<div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0f14] flex items-center justify-center p-6 relative overflow-hidden">
				<div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.05),transparent)] pointer-events-none"></div>
				<div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-12 rounded-[3rem] shadow-2xl border border-slate-200 dark:border-slate-800 text-center max-w-md relative z-10">
					<div className="w-20 h-20 bg-red-50 dark:bg-red-500/10 rounded-3xl flex items-center justify-center text-red-500 mx-auto mb-8">
						<span className="material-symbols-outlined text-4xl">error</span>
					</div>
					<h1 className="text-3xl font-lexend font-black text-slate-900 dark:text-white mb-4 tracking-tight">
						Instructor not found
					</h1>
					<p className="text-slate-500 dark:text-slate-400 mb-8 text-lg font-medium">
						The instructor profile you are looking for does not exist or has been moved.
					</p>
					<a
						href="/"
						className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-white font-black rounded-2xl hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 active:scale-95"
					>
						Back to Home
						<span className="material-symbols-outlined">arrow_forward</span>
					</a>
				</div>
			</div>
		);
	}

	// Pagination logic
	const totalCourses = profile.courses.length;
	const totalPages = Math.ceil(totalCourses / coursesPerPage);
	const indexOfLastCourse = currentPage * coursesPerPage;
	const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;
	const currentCourses = profile.courses.slice(indexOfFirstCourse, indexOfLastCourse);

	return (
		<div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0f14] relative overflow-hidden">
			{/* Decorative Background */}
			<div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-900/5 pointer-events-none"></div>
			
			<Header />

			<main className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-12 relative z-10">
				{/* 1. Instructor Basic Info Card */}
				<div className="bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-8 md:p-12 shadow-xl shadow-slate-200/20 dark:shadow-none mb-16">
					<div className="flex flex-col lg:flex-row gap-12 items-start">
						{/* Avatar Area */}
						<div className="flex-shrink-0 mx-auto lg:mx-0">
							<div className="relative group">
								<UserAvatar
									src={profile.avatarUrl}
									fullName={profile.fullName}
									size="2xl"
									className="!w-48 !h-48 !shadow-2xl !border-4 border-white dark:border-slate-800 transition-transform duration-500 group-hover:scale-105"
								/>
								<div className="absolute -inset-4 bg-primary/20 blur-3xl rounded-full -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
							</div>
							
							{/* Social Links below avatar */}
							<div className="flex gap-3 justify-center mt-8">
								{profile.websiteUrl && <SocialIconLink href={profile.websiteUrl} icon={<Globe size={18} />} label="Website" platform="website" />}
								{profile.facebookUrl && <SocialIconLink href={profile.facebookUrl} icon={<Facebook size={18} />} label="Facebook" platform="facebook" />}
								{profile.linkedinUrl && <SocialIconLink href={profile.linkedinUrl} icon={<Linkedin size={18} />} label="LinkedIn" platform="linkedin" />}
								{profile.instagramUrl && <SocialIconLink href={profile.instagramUrl} icon={<Instagram size={18} />} label="Instagram" platform="instagram" />}
								{profile.tikTokUrl && <SocialIconLink href={profile.tikTokUrl} icon={<TikTokIcon size={18} />} label="TikTok" platform="tiktok" />}
							</div>
						</div>

						{/* Info Content Area */}
						<div className="flex-1">
							<div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
								<div>
									<h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white font-lexend tracking-tight mb-3">
										{profile.fullName}
									</h1>
									<div className="inline-flex items-center px-4 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
										<p className="text-[10px] font-black text-slate-500 dark:text-slate-400 leading-none uppercase tracking-widest">
											{profile.headLine || "Professional Instructor"}
										</p>
									</div>
								</div>
								
								{/* Stats Badges */}
								<div className="flex flex-wrap gap-3">
									<StatBadge icon={<Users size={14} />} label="Students" value={profile.totalStudents.toLocaleString()} color="blue" />
									<StatBadge icon={<MessageSquare size={14} />} label="Reviews" value={profile.totalReviews.toLocaleString()} color="purple" />
									<StatBadge icon={<Star size={14} />} label="Rating" value={profile.averageRating} color="amber" />
									<StatBadge icon={<PlayCircle size={14} />} label="Courses" value={profile.totalCourses} color="emerald" />
								</div>
							</div>

							<div className="h-px bg-slate-100 dark:bg-slate-800 mb-8 w-full"></div>

							<div className="relative">
								<div className={cn(
									"text-slate-600 dark:text-slate-400 leading-relaxed text-base font-medium space-y-4 transition-all duration-500",
									!showFullBio && profile.bio && profile.bio.length > 400 ? "max-h-[160px] overflow-hidden" : ""
								)}>
									{profile.bio ? (
										profile.bio.split("\n").map((p, i) => (
											<p key={i}>{p}</p>
										))
									) : (
										<p className="italic opacity-60">No biography provided.</p>
									)}
								</div>
								
								{!showFullBio && profile.bio && profile.bio.length > 400 && (
									<div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white dark:from-[#0a0f14]/50 to-transparent"></div>
								)}
							</div>

							{profile.bio && profile.bio.length > 400 && (
								<button
									onClick={() => setShowFullBio(!showFullBio)}
									className="mt-6 flex items-center gap-2 text-primary font-black text-sm uppercase tracking-widest hover:gap-3 transition-all group"
								>
									{showFullBio ? "Show Less" : "Read Full Bio"}
									<span className={cn("material-symbols-outlined text-base transition-transform duration-300", showFullBio ? "rotate-180" : "group-hover:translate-x-1")}>
										arrow_right_alt
									</span>
								</button>
							)}
						</div>
					</div>
				</div>

				{/* 2. Instructor's Courses Section */}
				<div className="space-y-12">
					<div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
						<div className="flex items-center gap-6">
							<h2 className="text-3xl font-lexend font-black text-slate-900 dark:text-white tracking-tight">
								Instructor Courses
							</h2>
							<div className="flex items-center gap-2 px-4 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-black rounded-full uppercase tracking-widest">
								<span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
								{totalCourses} TOTAL
							</div>
						</div>
					</div>

					{totalCourses > 0 ? (
						<>
							<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
								{currentCourses.map((course, idx) => (
									<div
										key={course.id}
										className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both"
										style={{ animationDelay: `${idx * 100}ms` }}
									>
										<CourseCard course={course} />
									</div>
								))}
							</div>

							{/* Pagination UI */}
							{totalPages > 1 && (
								<div className="mt-20 flex items-center justify-center gap-3">
									<button
										disabled={currentPage === 1}
										onClick={() => setCurrentPage(prev => prev - 1)}
										className="w-12 h-12 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-primary hover:text-white hover:border-primary disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-all shadow-sm active:scale-90"
									>
										<ChevronLeft size={20} />
									</button>
									
									<div className="flex items-center gap-3">
										{[...Array(totalPages)].map((_, i) => (
											<button
											key={i}
											onClick={() => setCurrentPage(i + 1)}
											className={cn(
												"w-12 h-12 rounded-2xl font-black text-sm transition-all duration-300",
												currentPage === i + 1
													? "bg-primary text-white shadow-xl shadow-primary/30 scale-110"
													: "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
											)}
										>
											{(i + 1).toString().padStart(2, "0")}
										</button>
										))}
									</div>

									<button
										disabled={currentPage === totalPages}
										onClick={() => setCurrentPage(prev => prev + 1)}
										className="w-12 h-12 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-primary hover:text-white hover:border-primary disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-all shadow-sm active:scale-90"
									>
										<ChevronRight size={20} />
									</button>
								</div>
							)}
						</>
					) : (
						<div className="py-24 text-center bg-white/50 dark:bg-slate-900/30 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800 backdrop-blur-sm">
							<div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-6">
								<PlayCircle size={40} className="text-slate-300 dark:text-slate-600" />
							</div>
							<h3 className="text-xl font-lexend font-black text-slate-900 dark:text-white mb-2">No courses yet</h3>
							<p className="text-slate-500 dark:text-slate-400 font-medium">This instructor hasn't published any courses yet.</p>
						</div>
					)}
				</div>
			</main>

			<CourseFooter />
		</div>
	);
};

// --- Helper Components ---

const StatBadge = ({ icon, label, value, color }: { icon: any, label: string, value: string | number, color: string }) => {
	const colors: any = {
		blue: "text-blue-600 bg-blue-50 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20",
		purple: "text-purple-600 bg-purple-50 dark:bg-purple-500/10 border-purple-100 dark:border-purple-500/20",
		amber: "text-amber-500 bg-amber-50 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20",
		emerald: "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20",
	};
	return (
		<div className={cn("px-4 py-2.5 rounded-2xl flex items-center gap-3 border transition-all hover:scale-105", colors[color])}>
			<div className="opacity-80">{icon}</div>
			<div className="flex flex-col">
				<span className="text-[15px] font-black leading-none tracking-tight">{value}</span>
				<span className="text-[9px] font-black uppercase tracking-widest opacity-80 mt-1.5">{label}</span>
			</div>
		</div>
	);
};

const TikTokIcon = ({ size = 20 }: { size?: number }) => (
	<svg 
		width={size} 
		height={size} 
		viewBox="0 0 24 24" 
		fill="none" 
		stroke="currentColor" 
		strokeWidth="2" 
		strokeLinecap="round" 
		strokeLinejoin="round"
	>
		<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
	</svg>
);

const SocialIconLink = ({ href, icon, label, platform }: { href: string; icon: any; label: string; platform: string }) => {
	const platformColors: Record<string, string> = {
		facebook: "hover:bg-[#1877F2] hover:border-[#1877F2] hover:shadow-[#1877F2]/30",
		linkedin: "hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:shadow-[#0A66C2]/30",
		instagram: "hover:bg-[#E4405F] hover:border-[#E4405F] hover:shadow-[#E4405F]/30",
		tiktok: "hover:bg-black hover:border-black hover:shadow-black/30",
		website: "hover:bg-slate-600 hover:border-slate-600 hover:shadow-slate-600/30",
	};

	return (
		<div className="group/link relative">
			<a
				href={href}
				target="_blank"
				rel="noreferrer"
				className={cn(
					"w-12 h-12 rounded-2xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-white transition-all duration-500 hover:-translate-y-2 active:scale-90 group/icon shadow-sm",
					platformColors[platform] || "hover:bg-primary hover:border-primary hover:shadow-primary/30"
				)}
			>
				<div className="transition-transform duration-500 group-hover/icon:scale-110">
					{icon}
				</div>
			</a>
			<div className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-black rounded-xl opacity-0 group-hover/link:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap shadow-2xl translate-y-2 group-hover/link:translate-y-0 z-50 border border-slate-700/50">
				{label}
				<div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-slate-900 dark:border-t-slate-800"></div>
			</div>
		</div>
	);
};

export default InstructorProfilePage;

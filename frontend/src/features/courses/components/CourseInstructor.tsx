import { Link } from "react-router-dom";
import { cn } from "@/shared/lib/utils";
import type { Instructor } from "@/features/common/types";
import UserAvatar from "@/features/auth/components/UserAvatar";
import {
	Star,
	Users,
	MessageSquare,
	PlayCircle,
	Globe,
	Facebook,
	Linkedin,
	Instagram,
} from "lucide-react";

const CourseInstructor = ({ instructor }: { instructor: Instructor }) => {
	if (!instructor) return null;

	const name = instructor.fullName || "Anonymous Instructor";
	const title = instructor.headLine || "Professional Instructor";
	const bio = instructor.bio || "No biography provided yet.";
	const avatar = instructor.avatarUrl;

	// Real stats from instructor object
	const rating = instructor.averageRating || 0;
	const reviews = instructor.totalReviews?.toLocaleString() || "0";
	const students = instructor.totalStudents?.toLocaleString() || "0";
	const coursesCount = instructor.totalCourses || 0;

	return (
		<div className="group/instructor">
			<h2 className="text-2xl font-black text-slate-900 dark:text-white mb-8 font-lexend tracking-tight">
				Instructor
			</h2>

			<div className="flex flex-col md:flex-row gap-8 items-start">
				<div className="flex-shrink-0 mx-auto md:mx-0">
					<div className="relative group/avatar">
						<UserAvatar
							src={avatar}
							fullName={name}
							size="2xl"
							className="!w-44 !h-44 !shadow-2xl !border-4 border-white dark:border-slate-800 transition-transform duration-500 group-hover/instructor:scale-105 relative z-10"
						/>
						<div className="absolute -inset-4 bg-primary/20 blur-3xl rounded-full -z-0 opacity-0 group-hover/instructor:opacity-100 transition-opacity duration-500"></div>
					</div>

					{/* Social Links Small */}
					<div className="flex gap-3 justify-center mt-8">
						{instructor.websiteUrl && <MiniSocialLink href={instructor.websiteUrl} icon={<Globe size={18} />} platform="website" />}
						{instructor.facebookUrl && <MiniSocialLink href={instructor.facebookUrl} icon={<Facebook size={18} />} platform="facebook" />}
						{instructor.linkedinUrl && <MiniSocialLink href={instructor.linkedinUrl} icon={<Linkedin size={18} />} platform="linkedin" />}
						{instructor.instagramUrl && <MiniSocialLink href={instructor.instagramUrl} icon={<Instagram size={18} />} platform="instagram" />}
						{instructor.tikTokUrl && <MiniSocialLink href={instructor.tikTokUrl} icon={<TikTokIcon size={18} />} platform="tiktok" />}
					</div>
				</div>

				<div className="flex-1">
					<div className="mb-6 text-center md:text-left">
						<Link to={`/instructor/${instructor.id}`}>
							<h3 className="text-xl font-black text-primary hover:text-primary/80 transition-colors font-lexend underline decoration-2 underline-offset-8 decoration-primary/20 hover:decoration-primary">
								{name}
							</h3>
						</Link>
						<p className="text-slate-500 dark:text-slate-400 font-bold mt-2 text-sm uppercase tracking-wider">
							{title}
						</p>
					</div>

					<div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
						<InstructorMiniStat
							icon={<Star size={14} className="text-amber-500" />}
							value={rating}
							label="Rating"
						/>
						<InstructorMiniStat
							icon={
								<MessageSquare
									size={14}
									className="text-purple-500"
								/>
							}
							value={reviews}
							label="Reviews"
						/>
						<InstructorMiniStat
							icon={<Users size={14} className="text-blue-500" />}
							value={students}
							label="Students"
						/>
						<InstructorMiniStat
							icon={
								<PlayCircle
									size={14}
									className="text-emerald-500"
								/>
							}
							value={coursesCount}
							label="Courses"
						/>
					</div>

					<div className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium text-sm line-clamp-4 hover:line-clamp-none transition-all duration-300">
						{bio}
					</div>
				</div>
			</div>
		</div>
	);
};

const InstructorMiniStat = ({
	icon,
	value,
	label,
}: {
	icon: any;
	value: string | number;
	label: string;
}) => (
	<div className="flex flex-col gap-1">
		<div className="flex items-center gap-2">
			{icon}
			<span className="text-sm font-black text-slate-900 dark:text-white">
				{value}
			</span>
		</div>
		<span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
			{label}
		</span>
	</div>
);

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

const MiniSocialLink = ({ href, icon, platform }: { href: string; icon: any; platform: string }) => {
	const platformColors: Record<string, string> = {
		facebook: "hover:bg-[#1877F2] hover:border-[#1877F2] hover:shadow-[#1877F2]/30",
		linkedin: "hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:shadow-[#0A66C2]/30",
		instagram: "hover:bg-[#E4405F] hover:border-[#E4405F] hover:shadow-[#E4405F]/30",
		tiktok: "hover:bg-black hover:border-black hover:shadow-black/30",
		website: "hover:bg-slate-600 hover:border-slate-600 hover:shadow-slate-600/30",
	};

	return (
		<a
			href={href}
			target="_blank"
			rel="noreferrer"
			className={cn(
				"w-10 h-10 rounded-2xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-white transition-all duration-500 hover:-translate-y-1.5 active:scale-95 group/icon shadow-sm",
				platformColors[platform] || "hover:bg-primary hover:border-primary hover:shadow-primary/30"
			)}
		>
			<div className="transition-transform duration-500 group-hover/icon:scale-110">
				{icon}
			</div>
		</a>
	);
};

export default CourseInstructor;

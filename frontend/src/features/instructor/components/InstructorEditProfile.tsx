import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
	Facebook,
	Instagram,
	Linkedin,
	Video, // Dùng cho TikTok
	Globe,
	Trash2,
} from "lucide-react";
import { toast } from "sonner";
import ProfileHeader from "./ProfileHeader";
import api from "@/shared/lib/axios";

// --- 1. SCHEMA ĐẦY ĐỦ CÁC TRƯỜNG ---
const profileSchema = z.object({
	fullName: z.string().min(2, "Họ tên phải có ít nhất 2 ký tự"),
	headLine: z.string().min(2, "Tiêu đề không được để trống"),
	bio: z.string().max(500, "Tiểu sử không được quá 500 ký tự"),
	facebookUrl: z.string().optional(),
	linkedinUrl: z.string().optional(),
	instagramUrl: z.string().optional(),
	tiktokUrl: z.string().optional(),
	websiteUrl: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const InstructorEditProfile = () => {
	const [avatarUrl, setAvatarUrl] = useState<string>("");
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting, isDirty },
	} = useForm<ProfileFormValues>({
		resolver: zodResolver(profileSchema),
		defaultValues: {
			fullName: "Nguyễn Hữu Tường Vân",
			headLine: "Senior Backend Developer",
			bio: "Mình là một Backend Developer đam mê hệ sinh thái .NET và hệ thống phân tán. Với hơn 3 năm kinh nghiệm làm việc với C# và ASP.NET Core, mình hy vọng sẽ mang đến những kiến thức thực chiến nhất cho các bạn học viên tại EduFlow...",
			facebookUrl: "van.em.dong.2024",
			linkedinUrl: "",
			instagramUrl: "",
			tiktokUrl: "",
			websiteUrl: "",
		},
	});

	const onSubmit = async (data: ProfileFormValues) => {
		try {
			await api.put("/user/profile", data);
			toast.success("Hồ sơ đã được cập nhật thành công!");
		} catch (error) {
			toast.error("Có lỗi xảy ra khi cập nhật hồ sơ.");
		}
	};

	const [isFetchingProfile, setIsFetchingProfile] = useState(false);

	useEffect(() => {
		const fetchProfile = async () => {
			setIsFetchingProfile(true);
			try {
				const response = await api.get("/user/profile");

				const {
					fullName,
					headLine,
					bio,
					facebookUrl,
					linkedinUrl,
					instagramUrl,
					tiktokUrl,
					websiteUrl,
					avatarUrl,
				} = response.data;
				reset({
					fullName,
					headLine,
					bio,
					facebookUrl,
					linkedinUrl,
					instagramUrl,
					tiktokUrl,
					websiteUrl,
				});
				setIsFetchingProfile(false);
				setAvatarUrl(avatarUrl);
			} catch (error) {
				toast.error("Không thể tải thông tin hồ sơ.");
				console.error("Fetch profile error:", error);
			}
		};

		fetchProfile();
	}, []);

	if (isFetchingProfile) {
		return <div>Đang tải thông tin hồ sơ...</div>;
	}

	return (
		<form onSubmit={handleSubmit(onSubmit)}>
			<div className="bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
				{/* Banner */}
				<div className="relative h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden">
					<img
						src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop"
						alt="Banner"
						className="w-full h-full object-cover opacity-60"
					/>
				</div>

				<div className="px-8 pb-10">
					<ProfileHeader avatarUrl={avatarUrl} />

					<div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
						{/* LEFT COLUMN: Basic Info */}
						<div className="lg:col-span-7 space-y-6">
							<h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 border-b pb-2">
								Thông tin cơ bản
							</h3>

							<div className="space-y-4">
								<InputGroup
									label="Họ và Tên"
									error={errors.fullName?.message}
									{...register("fullName")}
								/>
								<InputGroup
									label="Tiêu đề chuyên môn"
									error={errors.headLine?.message}
									{...register("headLine")}
								/>
								<div>
									<label className="block text-sm font-semibold text-slate-500 mb-2">
										Tiểu sử giảng viên
									</label>
									<textarea
										rows={8}
										{...register("bio")}
										className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 px-4 focus:ring-2 focus:ring-primary outline-none transition-all text-slate-900 dark:text-white leading-relaxed"
									/>
									{errors.bio && (
										<p className="text-red-500 text-xs mt-1">
											{errors.bio.message}
										</p>
									)}
								</div>
							</div>
						</div>

						{/* RIGHT COLUMN: Social Links - TRẢ LẠI ĐỦ 5 TRƯỜNG */}
						<div className="lg:col-span-5 space-y-6">
							<h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 border-b pb-2">
								Liên kết mạng xã hội
							</h3>

							<div className="space-y-4">
								<SocialInput
									label="Facebook"
									prefix="facebook.com/"
									icon={
										<Facebook
											size={18}
											className="text-blue-600"
										/>
									}
									{...register("facebookUrl")}
								/>
								<SocialInput
									label="LinkedIn"
									prefix="linkedin.com/in/"
									icon={
										<Linkedin
											size={18}
											className="text-blue-700"
										/>
									}
									{...register("linkedinUrl")}
								/>
								<SocialInput
									label="Instagram"
									prefix="instagram.com/"
									icon={
										<Instagram
											size={18}
											className="text-pink-600"
										/>
									}
									{...register("instagramUrl")}
								/>
								<SocialInput
									label="TikTok"
									prefix="tiktok.com/@"
									icon={
										<Video
											size={18}
											className="text-slate-900 dark:text-white"
										/>
									}
									{...register("tiktokUrl")}
								/>
								<SocialInput
									label="Website cá nhân"
									prefix="https://"
									icon={
										<Globe
											size={18}
											className="text-emerald-600"
										/>
									}
									error={errors.websiteUrl?.message}
									{...register("websiteUrl")}
								/>
							</div>
						</div>
					</div>

					{/* Footer Actions */}
					<div className="mt-12 pt-8 flex flex-col sm:flex-row items-center justify-end gap-4 border-t border-slate-100 dark:border-slate-800">
						<button
							type="submit"
							// Nút bị disable nếu: Đang gửi HOẶC Form chưa có thay đổi gì
							disabled={isSubmitting || !isDirty}
							className="w-full sm:w-auto px-12 py-3 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-400 active:scale-95 transition-all"
						>
							{isSubmitting ? "Đang lưu..." : "Lưu hồ sơ"}
						</button>
					</div>
				</div>
			</div>
		</form>
	);
};

/* --- SUB-COMPONENTS --- */

const InputGroup = React.forwardRef(
	({ label, error, ...props }: any, ref: any) => (
		<div className="flex-1">
			<label className="block text-sm font-semibold text-slate-500 mb-2">
				{label}
			</label>
			<input
				ref={ref}
				type="text"
				className={`w-full bg-slate-50 dark:bg-slate-800 border ${error ? "border-red-500" : "border-slate-200"} dark:border-slate-700 rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary outline-none transition-all shadow-sm`}
				{...props}
			/>
			{error && <p className="text-red-500 text-xs mt-1">{error}</p>}
		</div>
	),
);

const SocialInput = React.forwardRef(
	({ label, prefix, icon, error, ...props }: any, ref: any) => (
		<div>
			<label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">
				{label}
			</label>
			<div
				className={`flex items-center bg-white dark:bg-slate-800 border ${error ? "border-red-500" : "border-slate-200"} dark:border-slate-700 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary transition-all shadow-sm group`}
			>
				<div className="pl-4 pr-2 py-3 bg-slate-50/50 dark:bg-slate-800/50">
					{icon}
				</div>
				<span className="text-slate-400 text-sm font-medium select-none">
					{prefix}
				</span>
				<input
					ref={ref}
					type="text"
					className="flex-1 bg-transparent border-none py-3 px-2 outline-none text-sm text-slate-900 dark:text-white"
					{...props}
				/>
			</div>
			{error && <p className="text-red-500 text-xs mt-1">{error}</p>}
		</div>
	),
);

export default InstructorEditProfile;

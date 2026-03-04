import React, { useState } from "react";
import {
	Upload,
	X,
	Lock,
	Globe,
	CheckCircle2,
	ArrowRight,
	Image as ImageIcon,
} from "lucide-react";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "@/lib/axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";

export const createExamSchema = z
	.object({
		title: z.string().min(1, "Tên đề thi là bắt buộc"),
		description: z.string().optional(),
		isPublic: z.boolean(),
		hasPassword: z.boolean(),
		password: z.string().optional(),
		confirmPassword: z.string().optional(),
		image: z.any().optional(),
	})
	.refine(
		(data) => {
			if (!data.hasPassword) return true;
			return data.password && data.password.length >= 6;
		},
		{
			message: "Mật khẩu tối thiểu 6 ký tự",
			path: ["password"],
		},
	)
	.refine(
		(data) => {
			if (!data.hasPassword) return true;
			return data.password === data.confirmPassword;
		},
		{
			message: "Mật khẩu xác nhận không khớp",
			path: ["confirmPassword"],
		},
	);

export type CreateExamFormData = z.infer<typeof createExamSchema>;

const WorkspaceCreateExam = () => {
	const { accessToken } = useAuthStore();
	const {
		register,
		handleSubmit,
		setValue,
		watch,
		formState: { errors, isSubmitting },
	} = useForm<CreateExamFormData>({
		resolver: zodResolver(createExamSchema),
		defaultValues: {
			title: "",
			description: "",
			isPublic: true,
			hasPassword: false,
		},
	});

	const isPublic = watch("isPublic");
	const hasPassword = watch("hasPassword");

	// --- NEW: giữ file trong state (React way) ---
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [imagePreview, setImagePreview] = useState<string | null>(null);

	const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		// optional: validate size/type
		if (file.size > 5 * 1024 * 1024) {
			toast.error("Ảnh tối đa 5MB");
			return;
		}

		setSelectedFile(file);
		setImagePreview(URL.createObjectURL(file));
		// lưu vào react-hook-form nếu bạn muốn truy cập thông qua form state
		setValue("image", file);
	};

	const removeImage = () => {
		setSelectedFile(null);
		setImagePreview(null);
		setValue("image", undefined);
	};

	const onSubmit = async (data: CreateExamFormData) => {
		try {
			const formData = new FormData();

			// Text / boolean fields (tên field nên khớp DTO backend)
			formData.append("Title", data.title);
			formData.append("Description", data.description || "");
			formData.append("IsPublic", String(data.isPublic));
			formData.append("IsPasswordRequired", String(data.hasPassword));
			if (data.password) formData.append("Password", data.password);

			// File: append từ selectedFile (React state) — tên field = ThumbnailImage (phù hợp IFormFile ThumbnailImage)
			if (selectedFile) {
				formData.append(
					"ThumbnailImage",
					selectedFile,
					selectedFile.name,
				);
			}

			// IMPORTANT: KHÔNG set header Content-Type thủ công.
			// axios sẽ tự set multipart boundary.

			// Note: endpoint nên là '/api/exam' nếu backend route là [Route("api/[controller]")]
			const res = await api.post("/exam", formData);

			toast.success("Tạo đề thi thành công!");
		} catch (error) {
			console.error("Create exam failed:", error);
			toast.error("Lỗi: tạo đề thi thất bại");
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
			<div className="max-w-6xl mx-auto">
				{/* Header */}
				<div className="mb-8">
					<h1 className="text-3xl font-bold text-gray-900">
						Thiết lập đề thi mới
					</h1>
					<p className="text-gray-500 mt-1">
						Điền thông tin cơ bản trước khi soạn câu hỏi.
					</p>
				</div>

				<form
					onSubmit={handleSubmit(onSubmit)}
					encType="multipart/form-data"
				>
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
						<div className="lg:col-span-4 space-y-4">
							<div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
								<label className="block text-sm font-semibold text-gray-700 mb-4">
									Ảnh bìa đề thi
								</label>

								<div className="relative group">
									{imagePreview ? (
										<div className="relative rounded-xl overflow-hidden border border-gray-200 shadow-inner aspect-video">
											<img
												src={imagePreview}
												alt="Preview"
												className="w-full h-full object-cover"
											/>
											<button
												type="button"
												onClick={removeImage}
												className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow-lg transition-transform hover:scale-110"
												title="Xóa ảnh"
											>
												<X size={16} />
											</button>
										</div>
									) : (
										<label className="flex flex-col items-center justify-center w-full aspect-[4/3] border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-blue-50 hover:border-blue-400 transition-all duration-300 group">
											<div className="flex flex-col items-center justify-center pt-5 pb-6">
												<div className="bg-white p-3 rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform">
													<Upload className="w-8 h-8 text-gray-400 group-hover:text-blue-500" />
												</div>
												<p className="mb-2 text-sm text-gray-500 font-medium">
													Nhấn để tải ảnh lên
												</p>
												<p className="text-xs text-gray-400">
													PNG, JPG (Tối đa 5MB)
												</p>
											</div>

											{/* NOTE: đặt name="ThumbnailImage" để dễ debug nếu cần */}
											<input
												type="file"
												name="ThumbnailImage"
												className="hidden"
												onChange={handleImageUpload}
												accept="image/*"
											/>
										</label>
									)}
								</div>
							</div>

							<div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3">
								<ImageIcon className="text-blue-500 w-5 h-5 flex-shrink-0" />
								<p className="text-xs text-blue-700 leading-relaxed">
									Ảnh bìa đẹp giúp đề thi của bạn thu hút
									nhiều người tham gia hơn 30%.
								</p>
							</div>
						</div>

						<div className="lg:col-span-8">
							<div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200 space-y-6">
								{/* Tên */}
								<div>
									<label className="block text-sm font-semibold text-gray-700 mb-2">
										Tên đề thi{" "}
										<span className="text-red-500">*</span>
									</label>
									<input
										type="text"
										className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
										placeholder="Ví dụ: Kiểm tra 15 phút - Đại số chương 1"
										{...register("title")}
									/>
								</div>

								{/* Mô tả */}
								<div>
									<label className="block text-sm font-semibold text-gray-700 mb-2">
										Mô tả ngắn
									</label>
									<textarea
										rows={3}
										className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400 resize-none"
										placeholder="Nhập hướng dẫn..."
										{...register("description")}
									></textarea>
								</div>

								<div className="border-t border-gray-100 my-4"></div>

								{/* Quyền */}
								<div>
									<label className="block text-sm font-semibold text-gray-700 mb-3">
										Quyền truy cập
									</label>
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
										<div
											onClick={() =>
												setValue("isPublic", true)
											}
											className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex items-start gap-3 ${isPublic ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}
										>
											<div
												className={`p-2 rounded-full ${isPublic ? "bg-blue-200 text-blue-700" : "bg-gray-100 text-gray-500"}`}
											>
												<Globe size={20} />
											</div>
											<div>
												<h4
													className={`font-semibold text-sm ${isPublic ? "text-blue-900" : "text-gray-700"}`}
												>
													Công khai
												</h4>
												<p className="text-xs text-gray-500 mt-1">
													Bất kỳ ai cũng có thể tìm và
													làm bài.
												</p>
											</div>
											{isPublic && (
												<CheckCircle2 className="w-5 h-5 text-blue-600 ml-auto" />
											)}
										</div>

										<div
											onClick={() =>
												setValue("isPublic", false)
											}
											className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex items-start gap-3 ${!isPublic ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}
										>
											<div
												className={`p-2 rounded-full ${!isPublic ? "bg-blue-200 text-blue-700" : "bg-gray-100 text-gray-500"}`}
											>
												<Lock size={20} />
											</div>
											<div>
												<h4
													className={`font-semibold text-sm ${!isPublic ? "text-blue-900" : "text-gray-700"}`}
												>
													Riêng tư
												</h4>
												<p className="text-xs text-gray-500 mt-1">
													Chỉ người có link mới thấy.
												</p>
											</div>
											{!isPublic && (
												<CheckCircle2 className="w-5 h-5 text-blue-600 ml-auto" />
											)}
										</div>
									</div>
								</div>

								{/* Password */}
								<div className="bg-gray-50 rounded-xl p-5 border border-gray-200 mt-4">
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-3">
											<div className="bg-white p-2 rounded-lg shadow-sm text-gray-600">
												<Lock size={18} />
											</div>
											<div>
												<label
													htmlFor="password-toggle"
													className="font-semibold text-gray-700 text-sm cursor-pointer select-none"
												>
													Đặt mật khẩu bảo vệ
												</label>
												<p className="text-xs text-gray-500">
													Người thi cần nhập mật khẩu
													để vào làm bài.
												</p>
											</div>
										</div>

										<label className="relative inline-flex items-center cursor-pointer">
											<input
												id="password-toggle"
												type="checkbox"
												className="sr-only peer"
												checked={hasPassword}
												onChange={(e) =>
													setValue(
														"hasPassword",
														e.target.checked,
													)
												}
											/>
											<div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
										</label>
									</div>

									<div
										className={`grid transition-all duration-300 ease-in-out ${hasPassword ? "grid-rows-[1fr] opacity-100 mt-4 pt-4 border-t border-gray-200" : "grid-rows-[0fr] opacity-0 mt-0 pt-0 overflow-hidden"}`}
									>
										<div className="overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-4">
											<div>
												<label className="block text-xs font-medium text-gray-700 mb-1.5">
													Mật khẩu truy cập
												</label>
												<input
													type="password"
													placeholder="••••••"
													className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
													{...register("password")}
												/>
											</div>
											<div>
												<label className="block text-xs font-medium text-gray-700 mb-1.5">
													Xác nhận mật khẩu
												</label>
												<input
													type="password"
													placeholder="••••••"
													className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
													{...register(
														"confirmPassword",
													)}
												/>
											</div>
										</div>
									</div>
								</div>

								{/* Submit */}
								<div className="pt-4 flex justify-end">
									<button
										className={cn(
											"flex items-center gap-2 bg-pink-400 hover:bg-pink-500 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-pink-200/70 transition-all hover:translate-y-[-2px] hover:shadow-pink-300/80 active:translate-y-0",
											isSubmitting &&
												"opacity-50 cursor-not-allowed",
										)}
										type="submit"
										disabled={isSubmitting}
									>
										<span>Tạo đề thi</span>
										<ArrowRight size={18} />
									</button>
								</div>
							</div>
						</div>
					</div>
				</form>
			</div>
		</div>
	);
};

export default WorkspaceCreateExam;

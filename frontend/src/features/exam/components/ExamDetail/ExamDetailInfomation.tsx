import React, { use, useState } from "react";
import {
	Facebook,
	Linkedin,
	Twitter,
	Copy,
	QrCode,
	Check,
	Link as LinkIcon,
	Star,
	Clock,
	ThumbsUp,
	Download,
	Eye,
	type LucideIcon,
} from "lucide-react";
import type { ExamData } from "@/types/recommendProps";
import type { ExamDetailType } from "@/types/exam";
import { useNavigate } from "react-router-dom";

type SocialButtonProps = {
	label: string;
	onClick: () => void;
	Icon: LucideIcon;
	className?: string;
};

const SocialButton: React.FC<SocialButtonProps> = ({
	label,
	onClick,
	Icon,
	className = "",
}) => {
	return (
		<button
			onClick={onClick}
			aria-label={label}
			title={label}
			className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm transform transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 ${className}`}
		>
			<Icon size={16} />
		</button>
	);
};

const ExamDetailInformation = ({ exam }: { exam: ExamDetailType }) => {
	const [copied, setCopied] = useState(false);
	const { title, creator, createdAt, thumbnailUrl } = exam;
	const navigate = useNavigate();
	const shareUrl =
		typeof window !== "undefined"
			? window.location.href
			: "https://eduquiz.io.vn/exam/1";

	// --- actions ---
	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(shareUrl);
			setCopied(true);
			setTimeout(() => setCopied(false), 1400);
		} catch {
			// fallback
			const el = document.createElement("textarea");
			el.value = shareUrl;
			document.body.appendChild(el);
			el.select();
			document.execCommand("copy");
			document.body.removeChild(el);
			setCopied(true);
			setTimeout(() => setCopied(false), 1400);
		}
	};

	const redirectDoExam = () => {
		navigate(`/exams/${exam.id}/prepare`, {
			state: {
				examTitle: exam.title,
				duration: exam.durationMinutes,
				questionCount: exam.questionCount,
			},
		});
	};

	const openShare = (provider: "facebook" | "linkedin" | "twitter") => {
		const url = encodeURIComponent(shareUrl);
		const text = encodeURIComponent(
			"Mời bạn làm thử đề này trên EduQuiz 👇",
		);
		if (provider === "facebook")
			window.open(
				`https://www.facebook.com/sharer/sharer.php?u=${url}`,
				"_blank",
			);
		if (provider === "linkedin")
			window.open(
				`https://www.linkedin.com/shareArticle?mini=true&url=${url}&summary=${text}`,
				"_blank",
			);
		if (provider === "twitter")
			window.open(
				`https://twitter.com/intent/tweet?url=${url}&text=${text}`,
				"_blank",
			);
	};

	return (
		<div className="bg-gray-50 py-10">
			<div className="max-w-7xl mx-auto px-4">
				{/* Unified card: header (pink) + content (3 columns inside) */}
				<div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
					<div className="px-6 pt-3">
						<h2 className="text-4 font-semibold text-pink-600">
							Thông tin đề thi
						</h2>
					</div>

					{/* Content: 3 columns inside the single rectangle */}
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start p-6 py-2">
						{/* LEFT: image (col-span 3) */}
						<div className="lg:col-span-3">
							<div className="rounded-md overflow-hidden">
								<div className="w-full aspect-[5/4] overflow-hidden rounded-md">
									<img
										src={thumbnailUrl}
										alt="Exam banner"
										className="w-full h-full object-cover"
									/>
								</div>
								{/* small meta under image */}
								<div className="mt-3 text-sm text-gray-600">
									Thông tin đề thi
								</div>
							</div>
						</div>

						{/* MIDDLE: exam info (col-span 6) */}
						<div className="lg:col-span-6">
							<div className="p-0">
								{/* Title + author */}
								<div className="flex items-start gap-4">
									<h1 className="text-lg md:text-2xl font-semibold text-gray-900 leading-tight">
										{title}
									</h1>
								</div>

								{/* author + date + small icons line */}
								<div className="flex items-center gap-3 mt-3 text-sm text-gray-600">
									<div className="inline-flex items-center gap-2">
										{/* fake avatar circle */}
										<div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-semibold">
											{creator
												.split(" ")
												.slice(0, 1)[0]?.[0] ?? "T"}
										</div>
										<span className="font-medium text-gray-800">
											{creator}
										</span>
									</div>

									<div className="flex items-center gap-1">
										<Clock
											size={14}
											className="text-gray-500"
										/>
										<span>
											{new Date(
												createdAt,
											).toLocaleDateString("vi-VN")}
										</span>
									</div>
								</div>

								{/* stats row */}
								<div className="flex items-center gap-4 mt-4 text-sm text-gray-600">
									<div className="flex items-center gap-1">
										<span className="inline-flex items-center justify-center w-6 h-6 rounded bg-yellow-50 text-yellow-600 text-xs">
											?
										</span>
										<span>120</span>
									</div>
									<div className="flex items-center gap-1">
										<Eye size={14} />
										<span>6209</span>
									</div>
									<div className="flex items-center gap-1">
										<ThumbsUp size={14} />
										<span>24</span>
									</div>
									<div className="flex items-center gap-1">
										<Download size={14} />
										<span>309</span>
									</div>
								</div>

								{/* rating */}
								<div className="mt-3 flex items-center gap-2">
									<span className="text-sm text-gray-700">
										Đánh giá (5.0)
									</span>
									<div className="flex items-center">
										{[1, 2, 3, 4, 5].map((i) => (
											<Star
												key={i}
												size={14}
												className="text-yellow-400 mr-0.5"
											/>
										))}
									</div>
								</div>

								{/* topics / categories */}
								<div className="mt-4">
									<div className="text-sm font-semibold text-gray-700 mb-2">
										Trường học
									</div>
									<div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-full px-3 py-1.5 shadow-sm">
										<div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-semibold">
											T
										</div>
										<span className="text-sm text-gray-700">
											Đại học Kinh doanh và Công nghệ Hà
											Nội
										</span>
									</div>
								</div>

								{/* Actions */}
								<div className="mt-6 flex flex-wrap gap-2">
									<button
										className="px-4 py-2 text-sm rounded-md bg-pink-500 text-white font-semibold hover:bg-pink-600 transition"
										onClick={redirectDoExam}
									>
										Làm bài
									</button>
								</div>
							</div>
						</div>

						{/* RIGHT: share / actions (col-span 3) */}
						<div className="lg:col-span-3">
							<div className="p-0">
								<div className="p-4">
									<div className="text-lg font-semibold text-gray-800 mb-3">
										Chia sẻ đề thi
									</div>

									{/* social icons row */}
									<div className="flex items-center gap-3 mb-3">
										<SocialButton
											label="Facebook"
											onClick={() =>
												openShare("facebook")
											}
											Icon={Facebook}
											className="bg-[#1877F2] text-white"
										/>
										<SocialButton
											label="LinkedIn"
											onClick={() =>
												openShare("linkedin")
											}
											Icon={Linkedin}
											className="bg-[#0A66C2] text-white"
										/>
										<SocialButton
											label="Twitter"
											onClick={() => openShare("twitter")}
											Icon={Twitter}
											className="bg-[#000] text-white"
										/>
									</div>

									<div className="relative flex py-3 items-center">
										<div className="flex-grow border-t border-gray-200"></div>
										<span className="flex-shrink mx-3 text-gray-400 text-sm italic">
											hoặc
										</span>
										<div className="flex-grow border-t border-gray-200"></div>
									</div>

									{/* big action buttons */}
									<div className="space-y-3">
										<button
											onClick={copyLink}
											className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-gradient-to-r from-blue-600 to-purple-500 text-white text-sm font-medium hover:opacity-95 transition"
										>
											{copied ? (
												<Check size={16} />
											) : (
												<Copy size={16} />
											)}
											{copied
												? "Đã sao chép"
												: "Sao chép link"}
										</button>

										<button
											onClick={() =>
												alert("Hiện QR code (modal)")
											}
											className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition"
										>
											<QrCode size={16} />
											Quét mã QRcode
										</button>

										<button
											onClick={() =>
												window.open(shareUrl, "_blank")
											}
											className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition"
										>
											<LinkIcon size={16} />
											Mở link
										</button>
									</div>

									{/* hint */}
									<div className="mt-4 text-xs text-gray-500">
										<div className="flex items-center gap-2">
											<span className="font-medium text-gray-700">
												Gợi ý:
											</span>
											<span>
												Nhấn vào biểu tượng để chia sẻ
												nhanh.
											</span>
										</div>
									</div>
								</div>
							</div>
						</div>
						{/* end right */}
					</div>
				</div>
			</div>
		</div>
	);
};

export default ExamDetailInformation;

import React, { useState } from "react";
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
	HelpCircle,
	Square,
	type LucideIcon,
} from "lucide-react";
type SocialButtonProps = {
	label: string;
	onClick: () => void;
	Icon: LucideIcon;
	className?: string;
};
// ExamDetailPage.tsx
// Redesigned responsive layout: left = detail, right = share card (sticky on md+).
// Social buttons have brand colors, hover states and subtle animations.

const SocialButton = ({
	label,
	onClick,
	Icon,
	className = "",
}: SocialButtonProps) => {
	return (
		<button
			onClick={onClick}
			aria-label={label}
			title={label}
			className={`w-11 h-11 rounded-full flex items-center justify-center shadow-sm transform transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 ${className}`}
		>
			<Icon size={18} />
		</button>
	);
};

const ShareCard = ({
	image = "https://s3.eduquiz.io.vn/eduquiz/workspace/em-la-dat/exam/IMG_1742018292.jpg",
	shareUrl = typeof window !== "undefined"
		? window.location.href
		: "https://eduquiz.io.vn",
}) => {
	const [copied, setCopied] = useState(false);

	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(shareUrl);
			setCopied(true);
			setTimeout(() => setCopied(false), 1800);
		} catch (e) {
			// fallback
			const el = document.createElement("textarea");
			el.value = shareUrl;
			document.body.appendChild(el);
			el.select();
			document.execCommand("copy");
			document.body.removeChild(el);
			setCopied(true);
			setTimeout(() => setCopied(false), 1800);
		}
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
		<div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
			<div className="aspect-[4/3] w-full overflow-hidden h-80">
				<img
					src={image}
					alt="Banner đề thi"
					className="w-full h-full object-cover"
				/>
			</div>

			<div className="p-4">
				<h4 className="text-lg font-semibold text-gray-800 mb-3">
					Chia sẻ đề thi
				</h4>

				<div className="flex items-center gap-3 mb-4">
					<SocialButton
						label="Chia sẻ lên Facebook"
						onClick={() => openShare("facebook")}
						Icon={Facebook}
						className="bg-[#1877F2] text-white"
					/>

					<SocialButton
						label="Chia sẻ lên LinkedIn"
						onClick={() => openShare("linkedin")}
						Icon={Linkedin}
						className="bg-[#0A66C2] text-white"
					/>

					<SocialButton
						label="Chia sẻ lên Twitter"
						onClick={() => openShare("twitter")}
						Icon={Twitter}
						className="bg-[#1DA1F2] text-white"
					/>

					<div className="flex-1" />

					{/* small link button */}
					<button
						onClick={() => window.open(shareUrl, "_blank")}
						aria-label="Mở link đề"
						title="Mở link đề"
						className="px-3 h-9 rounded-md flex items-center gap-2 text-sm border border-gray-200 hover:shadow-sm"
					>
						<LinkIcon size={14} />
						Mở
					</button>
				</div>

				<div className="grid grid-cols-1 gap-3">
					<button
						onClick={copyLink}
						className="flex items-center gap-2 justify-center py-2 px-3 rounded-md bg-gradient-to-r from-blue-600 to-purple-500 text-white font-medium hover:opacity-95 transition"
					>
						{copied ? <Check size={16} /> : <Copy size={16} />}
						<span>{copied ? "Đã sao chép" : "Sao chép link"}</span>
					</button>

					<button
						onClick={() =>
							alert(
								"Hiện QR code — bạn có thể mở modal/thiết lập generator ở đây.",
							)
						}
						className="flex items-center gap-2 justify-center py-2 px-3 rounded-md border border-gray-200 hover:shadow-sm"
					>
						<QrCode size={16} />
						Quét mã QR
					</button>
				</div>

				<div className="mt-4 text-xs text-gray-500">
					<div className="flex items-center gap-2">
						<span className="font-medium text-gray-700">
							Gợi ý:
						</span>
						<span>Nhấn vào biểu tượng để chia sẻ nhanh.</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ShareCard;

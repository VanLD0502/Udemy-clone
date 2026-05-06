import React, { useEffect, useMemo, useRef, useState } from "react";
import {
	Upload,
	Plus,
	Sigma,
	Gamepad2,
	MoreVertical,
	Wand2,
	Sparkles,
	HelpCircle,
} from "lucide-react";
import QuestionCard from "./QuestionCard";
import api from "@/lib/axios";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/useAuthStore";

interface QuestionInterface {
	id: number;
	text: string;
	options: {
		label: string;
		content: string;
		isCorrect: boolean;
	}[];
}

function parseQuestions(text: string): QuestionInterface[] {
	if (!text) return [];

	const questions: QuestionInterface[] = [];

	const questionRegex = /^\s*(?:Câu|Cau)\s*\d*\s*[:.]?\s*(.*)$/i;
	const optionStartRegex = /^\s*(\*?[A-D])[\.\)]\s*(.*)$/i;
	const inlineOptionSplitRegex = /(\*?[A-D][\.\)])/g;
	const pureOptionMarkerRegex = /^\*?[A-D][\.\)]$/i;

	let currentQuestion: QuestionInterface | null = null;
	let currentOptionIndex: number | null = null;

	const lines = text.split(/\r?\n/);

	for (const rawLine of lines) {
		const line = rawLine.replace(/\s+$/, ""); // chỉ trim cuối dòng
		const trimmed = line.trim();

		if (!trimmed) {
			// giữ xuống dòng trống
			if (
				currentOptionIndex !== null &&
				currentQuestion?.options[currentOptionIndex]
			) {
				currentQuestion.options[currentOptionIndex].content += "\n";
			} else if (currentQuestion) {
				currentQuestion.text += "\n";
			}
			continue;
		}

		// ===== CÂU HỎI =====
		const qMatch = trimmed.match(questionRegex);
		if (qMatch && trimmed.toLowerCase().startsWith("câu")) {
			currentQuestion = {
				id: questions.length + 1,
				text: qMatch[1] || "",
				options: [],
			};
			questions.push(currentQuestion);
			currentOptionIndex = null;
			continue;
		}

		// ===== ĐÁP ÁN =====
		const optionLineMatch = trimmed.match(optionStartRegex);
		if (optionLineMatch) {
			if (!currentQuestion) continue;

			const parts = trimmed.split(inlineOptionSplitRegex).filter(Boolean);

			for (let i = 0; i < parts.length; i++) {
				const part = parts[i].trim();

				if (pureOptionMarkerRegex.test(part)) {
					const content = (parts[i + 1] || "").trim();

					currentQuestion.options.push({
						label: part.replace(/[\*\.\)]/g, ""),
						content,
						isCorrect: part.startsWith("*"),
					});

					currentOptionIndex = currentQuestion.options.length - 1;
					i++;
				}
			}
			continue;
		}

		// ===== NỐI DÒNG (GIỮ \n) =====
		if (currentQuestion) {
			if (
				currentOptionIndex !== null &&
				currentQuestion.options[currentOptionIndex]
			) {
				currentQuestion.options[currentOptionIndex].content +=
					(currentQuestion.options[currentOptionIndex].content
						? "\n"
						: "") + line;
			} else {
				currentQuestion.text +=
					(currentQuestion.text ? "\n" : "") + line;
			}
		}
	}

	return questions;
}

// --- 1. Tạo Hook useDebounce ---
// Hook này giúp trì hoãn việc cập nhật giá trị cho đến khi hết khoảng thời gian delay
function useDebounce<T>(value: T, delay: number): T {
	const [debouncedValue, setDebouncedValue] = useState<T>(value);
	const textAreaRef = useRef<HTMLTextAreaElement>(null); // Tham chiếu tới textarea
	useEffect(() => {
		// Thiết lập timer để cập nhật giá trị sau 'delay' ms
		const handler = setTimeout(() => {
			setDebouncedValue(value);
		}, delay);

		// Hủy timer nếu value thay đổi (người dùng gõ tiếp) hoặc component unmount
		// Điều này giúp reset bộ đếm 700ms
		return () => {
			clearTimeout(handler);
		};
	}, [value, delay]);

	return debouncedValue;
}

const EditorLayout = () => {
	var { examId } = useParams();
	const [rawText, setRawText] = useState("");
	const rawTextRef = useRef(rawText);
	const [showGuide, setShowGuide] = useState(false);
	const [loading, setLoading] = useState(false);
	const isSavedRef = useRef(true);
	const guideRef = useRef<HTMLDivElement>(null);

	const debouncedRawText = useDebounce(rawText, 700);
	const textAreaRef = useRef<HTMLTextAreaElement>(null);

	const scrollToQuestion = (questionId: number) => {
		if (!textAreaRef.current) return;

		const lines = rawText.split("\n");
		let lineIndex = -1;
		let count = 0;

		// Tìm dòng chứa marker câu hỏi tương ứng với ID
		const questionMarkerRegex = /^(#|(?:Câu|Cau|Caau)\s*\d*[:.]?)/i;

		for (let i = 0; i < lines.length; i++) {
			if (questionMarkerRegex.test(lines[i].trim())) {
				count++;
				if (count === questionId) {
					lineIndex = i;
					break;
				}
			}
		}

		if (lineIndex !== -1) {
			const textArea = textAreaRef.current;
			// Tính toán chiều cao mỗi dòng (giả sử line-height khoảng 24px)
			const lineHeight = 24;
			textArea.scrollTop = lineIndex * lineHeight;

			// Highlight nhẹ để người dùng nhận biết (tùy chọn)
			textArea.focus();
			const startPos =
				lines.slice(0, lineIndex).join("\n").length +
				(lineIndex > 0 ? 1 : 0);
			const endPos = startPos + lines[lineIndex].length;
			textArea.setSelectionRange(startPos, endPos);
		}
	};

	// Dùng trong component:
	const parsedQuestions = useMemo(
		() => parseQuestions(debouncedRawText),
		[debouncedRawText],
	);

	const handlePublish = async () => {
		try {
			await handleSave();
			var res = await api.put(`/me/exams/${examId}/publish`);

			console.log(res.data);
			toast.success("Đề thi đã được publish thành công.");
		} catch (error) {
			console.log(error);
			toast.error("Đã có lỗi xảy ra khi publish đề thi.");
		}
	};

	const fetchRawText = async () => {
		setLoading(true);
		try {
			const res = await api.get(`/me/exams/${examId}/rawtext`);
			setRawText(res.data);
		} catch (error) {
			toast.error("Đã có lỗi xảy ra khi tải dữ liệu đề thi.");
			console.log("Lỗi fetchRawText:", error);
		} finally {
			setLoading(false);
		}
	};

	const handleSave = async () => {
		if (isSavedRef.current) return;
		try {
			// console.log("Accesstoken" + useAuthStore().accessToken);
			var res = await api.put(`/me/exams/${examId}/rawtext`, {
				RawText: rawTextRef.current,
			});
			toast.success("Đã lưu thay đổi.");
			console.log(res.data);
			isSavedRef.current = true;
		} catch (error) {
			toast.error("Lưu thay đổi thất bại.");
		}
	};
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && e.key === "s") {
				e.preventDefault();

				handleSave();
			}
		};

		fetchRawText();

		window.addEventListener("keydown", handleKeyDown);
		return () => {
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, []);

	useEffect(() => {
		isSavedRef.current = false;
		rawTextRef.current = rawText;
	}, [rawText]);

	return (
		<div className="flex h-screen w-full font-sans text-gray-700 bg-gray-50 overflow-hidden">
			{/* --- CỘT TRÁI: KHU VỰC SOẠN THẢO --- */}
			<div className="w-1/2 flex flex-col bg-white border-r border-gray-200 h-full shadow-lg z-10">
				{/* 1. Toolbar */}
				<div className="h-12 border-b border-gray-200 flex items-center px-2 space-x-1 overflow-x-auto">
					<button className="flex items-center space-x-1 px-3 py-1.5 hover:bg-gray-100 rounded text-sm text-gray-600 transition-colors">
						<Upload size={16} />
						<span>Upload</span>
					</button>
					<div className="h-4 w-px bg-gray-300 mx-2"></div>
					<button className="flex items-center space-x-1 px-3 py-1.5 hover:bg-gray-100 rounded text-sm text-gray-600 transition-colors">
						<Plus size={16} />
						<span>Chọn từ ngân hàng cá nhân</span>
					</button>
					<button className="flex items-center space-x-1 px-3 py-1.5 hover:bg-gray-100 rounded text-sm text-gray-600 transition-colors">
						<Sigma size={16} />
						<span>Chèn công thức</span>
					</button>
					<button className="flex items-center space-x-1 px-3 py-1.5 hover:bg-gray-100 rounded text-sm text-gray-600 transition-colors">
						<Gamepad2 size={16} />
						<span>Chèn nội dung tương tác</span>
					</button>
					<button className="ml-auto p-1.5 hover:bg-gray-100 rounded text-gray-500">
						<MoreVertical size={16} />
					</button>
				</div>

				{!loading && (
					<div className="flex-1 relative flex">
						<div className="w-10 pt-4 text-right pr-2 text-gray-400 text-sm select-none border-r border-transparent">
							1
						</div>

						<div className="flex-1 pt-4 pl-2">
							{/* --- CẬP NHẬT QUAN TRỌNG TẠI ĐÂY --- */}
							<textarea
								className="w-full h-full resize-none outline-none text-base text-gray-800 placeholder-gray-400"
								placeholder="Nhập @ để chèn từ ngân hàng cá nhân"
								// Binding value vào state rawText (hiển thị ngay)
								value={rawText ?? ""}
								// Cập nhật state khi gõ
								onChange={(e) => setRawText(e.target.value)}
								ref={textAreaRef}
							></textarea>
						</div>

						<div className="absolute bottom-4 right-4 flex flex-col space-y-2">
							<button className="bg-blue-100 text-blue-600 p-2 rounded-full hover:bg-blue-200 transition shadow-sm">
								<Sparkles size={20} />
							</button>
							<button className="bg-indigo-600 text-white p-3 rounded-full hover:bg-indigo-700 transition shadow-lg">
								<Wand2 size={20} />
							</button>
						</div>
					</div>
				)}
			</div>

			{/* --- CỘT PHẢI: PREVIEW ĐỀ THI --- */}
			<div className="flex-1 bg-gray-100 overflow-y-auto h-full p-8 scroll-smooth">
				<div className="max-w-2xl mx-auto">
					<div className="flex items-center justify-between mb-8 relative">
						{/* LEFT */}
						<div>
							<h2 className="text-xl font-bold text-gray-800">
								Xem trước đề thi
							</h2>
							<p className="text-sm text-gray-500">
								{rawText !== debouncedRawText
									? "Đang cập nhật..."
									: "Nội dung đã được cập nhật"}
							</p>
						</div>

						{/* RIGHT */}
						<div className="flex items-center gap-3 relative">
							{/* Count */}
							<div className="px-4 py-1.5 bg-white rounded-full border border-gray-200 text-xs font-semibold text-gray-600 shadow-sm">
								{parsedQuestions.length} câu hỏi
							</div>

							{/* Help icon */}
							<button
								onClick={() => setShowGuide((v) => !v)}
								className="w-9 h-9 flex items-center justify-center rounded-full
				border border-gray-200 text-gray-400
				hover:text-pink-400 hover:border-pink-300 transition"
							>
								<HelpCircle size={18} />
							</button>

							{/* GUIDE PANEL (floating like notification) */}
							{showGuide && (
								<div
									ref={guideRef}
									className="
					absolute right-0 top-12 z-50
					w-80 rounded-xl border border-pink-200
					bg-white shadow-xl
				"
								>
									<div className="px-4 py-3 border-b border-pink-100">
										<p className="font-semibold text-pink-500">
											Hướng dẫn nhập đề
										</p>
									</div>

									<div className="px-4 py-3 text-sm text-gray-700 space-y-2">
										<p>
											• Bắt đầu câu hỏi bằng{" "}
											<b>Câu 1, Câu 2...</b>
										</p>
										<p>
											• Đáp án: <b>A. B. C. D.</b>
										</p>
										<p>
											• Đánh dấu đúng bằng <b>*</b>
										</p>
										<p>
											• Câu hỏi & đáp án có thể xuống
											nhiều dòng
										</p>
									</div>
								</div>
							)}

							{/* Publish */}
							<button
								onClick={handlePublish}
								className="
				px-5 py-2 rounded-full text-sm font-semibold
				bg-pink-100 text-pink-600
				hover:bg-pink-200
				active:bg-pink-300
				transition shadow-sm
			"
							>
								Publish
							</button>
						</div>
					</div>

					{parsedQuestions.length > 0 ? (
						parsedQuestions.map((q) => (
							<div
								key={q.id}
								onClick={() => scrollToQuestion(q.id)}
								className="cursor-pointer transition-transform active:scale-[0.98]"
							>
								<QuestionCard question={q} />
							</div>
						))
					) : (
						<div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-300 rounded-2xl">
							<div className="bg-gray-200 p-4 rounded-full mb-4">
								<svg
									className="w-8 h-8 text-gray-400"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth="2"
										d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
									/>
								</svg>
							</div>
							<p className="text-gray-400 font-medium">
								Chưa có dữ liệu để hiển thị
							</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default EditorLayout;

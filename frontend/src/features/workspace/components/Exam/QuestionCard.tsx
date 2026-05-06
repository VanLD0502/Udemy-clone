import React from "react";

interface QuestionInterface {
	id: number;
	text: string;
	options: {
		label: string;
		content: string;
		isCorrect: boolean;
	}[];
}

const QuestionCard = React.memo(
	({ question }: { question: QuestionInterface }) => {
		return (
			<div className="bg-white border border-gray-200 rounded-lg px-4 py-3 mb-4">
				{/* Tiêu đề câu hỏi */}
				<div className="flex gap-2 mb-3 text-sm">
					<span className="font-semibold text-pink-500 shrink-0">
						Câu {question.id}.
					</span>
					<p className="text-gray-800 leading-relaxed">
						{question.text || "Đang nhập nội dung câu hỏi..."}
					</p>
				</div>

				{/* Danh sách đáp án */}
				<div className="flex flex-col gap-2 pl-3">
					{question.options.map((opt, index) => (
						<div
							key={index}
							className={`flex items-center gap-2 px-3 py-2 rounded-md border text-sm ${
								opt.isCorrect
									? "bg-emerald-50 border-emerald-200"
									: "bg-gray-50 border-gray-200"
							}`}
						>
							{/* Nhãn A B C D */}
							<div
								className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-semibold ${
									opt.isCorrect
										? "bg-emerald-400 text-white"
										: "bg-white border border-gray-300 text-gray-500"
								}`}
							>
								{opt.label}
							</div>

							<span
								className={`whitespace-pre-line ${
									opt.isCorrect
										? "text-emerald-700 font-medium"
										: "text-gray-700"
								}`}
							>
								{opt.content}
							</span>
						</div>
					))}
				</div>
			</div>
		);
	},
);

export default QuestionCard;

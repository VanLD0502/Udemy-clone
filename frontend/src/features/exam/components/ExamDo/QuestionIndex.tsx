import React from "react";

interface QuestionIndexProps {
	selected?: boolean[]; // mảng true/false cho từng câu
	statuses?: ("correct" | "wrong" | "unanswered")[]; // trang thai khi xem dap an
	columns?: number; // số cột trong lưới, mặc định 6
	onClickIndex?: (i: number) => void; // callback khi click ô
}

const QuestionIndex: React.FC<QuestionIndexProps> = ({
	selected,
	statuses,
	columns = 6,
	onClickIndex,
}) => {
	const totalCount = statuses?.length ?? selected?.length ?? 0;
	const answeredCount = statuses
		? statuses.filter((status) => status !== "unanswered").length
		: (selected?.filter(Boolean).length ?? 0);

	const getButtonClass = (status: "correct" | "wrong" | "unanswered") => {
		switch (status) {
			case "correct":
				return "border-emerald-500 bg-emerald-500 text-white";
			case "wrong":
				return "border-rose-500 bg-rose-500 text-white";
			default:
				return "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50";
		}
	};

	return (
		<div
			style={{
				fontFamily: "Space Grotesk, 'DM Sans', system-ui, sans-serif",
			}}
		>
			<div className="flex items-center justify-between mb-4">
				<div>
					<div className="text-xs uppercase tracking-[0.3em] text-slate-400">
						Muc luc
					</div>
					<div className="mt-1 text-lg font-semibold text-slate-900">
						Muc luc cau hoi
					</div>
				</div>
				<span className="text-xs font-medium text-emerald-600">
					{answeredCount}/{totalCount}
				</span>
			</div>

			<div
				className="grid gap-2"
				style={{
					gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
				}}
			>
				{(
					statuses ??
					selected?.map((item) =>
						item ? "correct" : "unanswered",
					) ??
					[]
				).map((status, idx) => (
					<button
						key={idx}
						type="button"
						className={`h-9 w-9 rounded-full border text-sm font-semibold transition-all ${getButtonClass(
							status,
						)}`}
						aria-pressed={status !== "unanswered"}
						onClick={() => onClickIndex && onClickIndex(idx)}
						disabled={!onClickIndex}
					>
						{idx + 1}
					</button>
				))}
			</div>
		</div>
	);
};

export default QuestionIndex;

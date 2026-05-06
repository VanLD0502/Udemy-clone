import React from "react";

interface ExamCardProps {
	question: {
		Id: number;
		Content: string;
		Options: { Label: string; Content: string; IsCorrect: boolean }[];
	};
	onSelectAnswer?: (label: string) => void;
	label: string | null;
	showCorrect?: boolean;
}
const ExamCard = ({
	question,
	onSelectAnswer,
	label,
	showCorrect = false,
}: ExamCardProps) => {
	const correctLabel =
		question.Options.find((option) => option.IsCorrect)?.Label ?? null;

	const getOptionStyle = (optionLabel: string) => {
		if (!showCorrect) {
			return label === optionLabel
				? "border-emerald-300 bg-emerald-50"
				: "border-slate-100 bg-white hover:border-emerald-200";
		}

		if (optionLabel === correctLabel) {
			return "border-emerald-300 bg-emerald-50";
		}

		if (label === optionLabel && label !== correctLabel) {
			return "border-rose-300 bg-rose-50";
		}

		return "border-slate-100 bg-white";
	};

	const getBadgeStyle = (optionLabel: string) => {
		if (!showCorrect) {
			return label === optionLabel
				? "border-emerald-500 bg-emerald-500"
				: "border-slate-200 bg-white";
		}

		if (optionLabel === correctLabel) {
			return "border-emerald-500 bg-emerald-500";
		}

		if (label === optionLabel && label !== correctLabel) {
			return "border-rose-500 bg-rose-500";
		}

		return "border-slate-200 bg-white";
	};

	const getLabelStyle = (optionLabel: string) => {
		if (!showCorrect) {
			return label === optionLabel
				? "text-emerald-600"
				: "text-slate-400";
		}

		if (optionLabel === correctLabel) {
			return "text-emerald-600";
		}

		if (label === optionLabel && label !== correctLabel) {
			return "text-rose-500";
		}

		return "text-slate-400";
	};

	const getContentStyle = (optionLabel: string) => {
		if (!showCorrect) {
			return label === optionLabel
				? "text-slate-900 font-medium"
				: "text-slate-700";
		}

		if (optionLabel === correctLabel) {
			return "text-slate-900 font-medium";
		}

		if (label === optionLabel && label !== correctLabel) {
			return "text-slate-900 font-medium";
		}

		return "text-slate-700";
	};
	return (
		<div
			className="bg-white rounded-3xl border border-slate-100 shadow-sm p-7 md:p-10"
			style={{
				fontFamily: "Space Grotesk, 'DM Sans', system-ui, sans-serif",
			}}
		>
			<div className="flex items-center justify-between mb-8">
				<div>
					<h2 className="mt-2 text-2xl md:text-3xl font-semibold text-slate-900">
						Câu {question.Id}
					</h2>
				</div>

				<button className="group h-11 w-11 flex items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-400 transition-all duration-300 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-500 hover:shadow-sm active:scale-95">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						className="w-5 h-5 group-hover:fill-orange-500/10"
					>
						<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
						<line x1="4" y1="22" x2="4" y2="15" />
					</svg>
				</button>
			</div>

			<p className="text-lg md:text-xl text-slate-700 leading-relaxed">
				{question.Content}
			</p>

			<div className="mt-8 space-y-3">
				{question.Options.map((option) => (
					<label
						key={option.Label}
						className={`flex items-start gap-4 rounded-2xl border px-4 py-4 transition-all focus-within:ring-2 focus-within:ring-emerald-200/70 ${getOptionStyle(
							option.Label,
						)}`}
					>
						<input
							type="radio"
							name="answer"
							value={option.Label}
							checked={label === option.Label}
							onChange={(e) => {
								onSelectAnswer?.(e.target.value);
							}}
							disabled={showCorrect}
							className="sr-only"
						/>

						<div
							className={`mt-1 h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all ${getBadgeStyle(
								option.Label,
							)}`}
						>
							{(label === option.Label ||
								(option.Label === correctLabel &&
									showCorrect)) && (
								<div className="h-2 w-2 rounded-full bg-white" />
							)}
						</div>

						<div className="flex-1">
							<div className="flex items-baseline gap-2">
								<span
									className={`text-sm font-semibold ${getLabelStyle(
										option.Label,
									)}`}
								>
									{option.Label}.
								</span>
								<span
									className={`text-base md:text-lg ${getContentStyle(
										option.Label,
									)}`}
								>
									{option.Content}
								</span>
							</div>
						</div>
					</label>
				))}
			</div>
		</div>
	);
};

export default ExamCard;

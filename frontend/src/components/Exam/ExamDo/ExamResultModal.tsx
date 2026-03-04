import React from "react";

interface ExamResultModalProps {
	open: boolean;
	score: number;
	correctCount: number;
	totalCount: number;
	onViewAnswers: () => void;
	onBack: () => void;
}

const ExamResultModal: React.FC<ExamResultModalProps> = ({
	open,
	score,
	correctCount,
	totalCount,
	onViewAnswers,
	onBack,
}) => {
	if (!open) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center px-4">
			<div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
			<div
				className="relative w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl"
				style={{
					fontFamily:
						"Space Grotesk, 'DM Sans', system-ui, sans-serif",
				}}
			>
				<div className="flex items-center justify-between">
					<div className="text-xs uppercase tracking-[0.35em] text-emerald-500">
						Hoan thanh
					</div>
					<span className="text-xs font-semibold text-slate-400">
						Ket qua
					</span>
				</div>

				<h3 className="mt-3 text-2xl font-semibold text-slate-900">
					Chuc mung ban hoan thanh bai thi
				</h3>
				<p className="mt-2 text-sm text-slate-500">
					Ban da lam duoc {correctCount}/{totalCount} cau dung
				</p>

				<div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
					<div className="text-xs uppercase tracking-[0.3em] text-emerald-500">
						Diem cua ban
					</div>
					<div className="mt-2 text-3xl font-semibold text-emerald-600">
						{score}/10
					</div>
				</div>

				<div className="mt-6 flex flex-col gap-3">
					<button
						type="button"
						onClick={onViewAnswers}
						className="w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
					>
						Xem dap an
					</button>
					<button
						type="button"
						onClick={onBack}
						className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
					>
						Tro ve
					</button>
				</div>
			</div>
		</div>
	);
};

export default ExamResultModal;

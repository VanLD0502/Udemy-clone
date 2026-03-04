import React, { useEffect, useMemo, useState } from "react";

interface ExamTimerProps {
	totalSeconds?: number;
	onTimeUp?: () => void;
	isRunning?: boolean;
}

const ExamTimer: React.FC<ExamTimerProps> = ({
	totalSeconds = 45 * 60,
	onTimeUp,
	isRunning = true,
}) => {
	const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);

	useEffect(() => {
		setRemainingSeconds(totalSeconds);
	}, [totalSeconds]);

	useEffect(() => {
		if (!isRunning) {
			return;
		}

		if (remainingSeconds <= 0) {
			if (onTimeUp) {
				onTimeUp();
			}
			return;
		}

		const timerId = window.setInterval(() => {
			setRemainingSeconds((prev) => Math.max(0, prev - 1));
		}, 1000);

		return () => window.clearInterval(timerId);
	}, [remainingSeconds, onTimeUp, isRunning]);

	const displayTime = useMemo(() => {
		const hours = Math.floor(remainingSeconds / 3600);
		const minutes = Math.floor((remainingSeconds % 3600) / 60);
		const seconds = remainingSeconds % 60;

		const pad = (value: number) => value.toString().padStart(2, "0");

		if (hours > 0) {
			return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
		}

		return `${pad(minutes)}:${pad(seconds)}`;
	}, [remainingSeconds]);

	const isUrgent = remainingSeconds <= 5 * 60;

	return (
		<div
			className="bg-white rounded-2xl border border-slate-100 p-5"
			style={{
				fontFamily: "Space Grotesk, 'DM Sans', system-ui, sans-serif",
			}}
		>
			<div className="flex items-center justify-between">
				<div>
					<div className="text-xs uppercase tracking-[0.3em] text-slate-400">
						Thoi gian con lai
					</div>
					<div
						className={`mt-2 text-3xl font-semibold ${
							isUrgent ? "text-rose-500" : "text-slate-900"
						}`}
						aria-live="polite"
					>
						{displayTime}
					</div>
				</div>

				<div
					className={`h-3 w-3 rounded-full ${
						isUrgent ? "bg-rose-500" : "bg-emerald-500"
					}`}
				/>
			</div>
		</div>
	);
};

export default ExamTimer;

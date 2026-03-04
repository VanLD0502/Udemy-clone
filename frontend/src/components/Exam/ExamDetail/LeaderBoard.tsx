import api from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Medal, Crown } from "lucide-react";
import { useParams } from "react-router-dom";

interface LeaderboardEntry {
	displayName: string;
	avatarUrl?: string;
	timeSpentSeconds: number;
	score: number;
}
const Skeleton = ({ className }: { className: string }) => (
	<div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

const fetchLeaderboard = async (
	examId: string,
): Promise<LeaderboardEntry[]> => {
	var response = await api.get<LeaderboardEntry[]>(
		`/exams/${examId}/leaderboard`,
	);
	await new Promise((r) => setTimeout(r, 1500)); // giả delay
	console.log(response.data);
	return response.data;
};

export function Leaderboard() {
	const { examId } = useParams<{ examId: string }>();
	const { isLoading, data, error } = useQuery({
		queryKey: ["leaderboard"],
		queryFn: () => fetchLeaderboard(examId!),
		enabled: !!examId,
	});

	if (isLoading) {
		return (
			<div className="w-full max-w-5xl mx-auto">
				{/* Skeleton Header */}
				<div className="mb-5 flex justify-center">
					<Skeleton className="h-9 w-60" />
				</div>

				{/* Skeleton Table */}
				<div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
					<Skeleton className="h-[360px] w-full" />
				</div>
			</div>
		);
	}

	if (error) {
		return <div className="text-red-500">Lỗi tải bảng xếp hạng</div>;
	}

	const formatSeconds = (seconds: number) => {
		const total = Math.round(seconds); // làm tròn
		const m = Math.floor(total / 60);
		const s = total % 60;

		return `${m}m ${s}s`;
	};

	return (
		<div className="w-full max-w-5xl mx-auto">
			{/* Header */}
			<div className="mb-5 text-center">
				<h1 className="text-3xl font-bold bg-gradient-to-r from-pink-300 to-pink-400 bg-clip-text text-transparent">
					Bảng Xếp Hạng
				</h1>
			</div>

			{/* Leaderboard Table */}
			<div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
				{/* Table Header */}
				<div className="bg-gray-50 border-b border-gray-200">
					<div className="grid grid-cols-[60px_50px_1fr_120px_120px] gap-4 px-6 py-3">
						<div className="text-sm font-semibold">Hạng</div>
						<div className="text-sm font-semibold">Avatar</div>
						<div className="text-sm font-semibold">Tên</div>
						<div className="text-sm font-semibold text-right">
							Thời gian
						</div>
						<div className="text-sm font-semibold text-right">
							Điểm
						</div>
					</div>
				</div>

				{/* Table Body */}
				<div className="divide-y divide-gray-100">
					{data!.map((entry, index) => (
						<div
							key={index}
							className="grid grid-cols-[60px_50px_1fr_120px_120px] gap-4 px-6 py-2.5 items-center hover:bg-gray-50"
						>
							<div className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-sm font-medium">
								{index + 1}
							</div>

							<img
								src={entry.avatarUrl || "Logo.png"}
								alt={entry.displayName}
								className="w-8 h-8 rounded-full"
							/>

							<div className="font-medium">
								{entry.displayName}
							</div>

							<div className="text-right">
								{/* {//Chuẩn hóa hiển thị thời gian */}
								{formatSeconds(entry.timeSpentSeconds)}
							</div>

							<div className="text-right font-medium">
								{entry.score}
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
export default Leaderboard;

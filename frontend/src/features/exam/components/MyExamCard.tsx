import React from "react";
import {
	Share2,
	Edit,
	Trash2,
	History,
	BarChart3,
	FileText,
	Users,
} from "lucide-react";
import { data, Link } from "react-router-dom";
import dayjs from "dayjs";

interface MyExamCardProps {
	exam: {
		id: string;
		title: string;
		thumbnailUrl: string;
		createdAt: string;
		questionCount: number;
		attemptCount: number;
	};
}

const MyExamCard = ({ exam }: MyExamCardProps) => {
	return (
		<div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
			{/* Ảnh đề thi */}
			<div className="relative h-60 bg-gradient-to-br from-blue-500 to-purple-600 overflow-hidden">
				<img
					src={exam.thumbnailUrl}
					alt={exam.title}
					className="w-full h-full object-cover"
				/>
				{/* <div className="absolute inset-0 bg-black bg-opacity-20"></div> */}
			</div>

			<div className="p-5">
				{/* Tên đề thi */}
				<h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1">
					{exam.title}
				</h3>

				{/* Ngày tạo */}
				<p className="text-sm text-gray-500 mb-4">
					Ngày tạo:{" "}
					{dayjs(exam.createdAt).format("DD/MM/YYYY") || "01/01/2024"}
				</p>

				{/* Thống kê */}
				<div className="flex items-center gap-4 mb-4">
					<div className="flex items-center gap-2 text-gray-600">
						<FileText className="w-5 h-5" />
						<span className="text-sm font-medium">
							{exam.questionCount} câu hỏi
						</span>
					</div>
					<div className="flex items-center gap-2 text-gray-600">
						<Users className="w-5 h-5" />
						<span className="text-sm font-medium">
							{exam.attemptCount} lượt thi
						</span>
					</div>
				</div>

				{/* Đường gạch ngang */}
				<hr className="border-gray-200 mb-4" />

				{/* Các thao tác */}
				<div className="flex items-center justify-between mb-4">
					<div className="flex gap-2">
						<button
							className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
							title="Chia sẻ"
						>
							<Share2 className="w-5 h-5" />
						</button>
						<button
							className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
							title="Chỉnh sửa"
						>
							<Link
								to={`/exams/${exam.id}/edit`}
								target="_blank"
								rel="noopener noreferrer"
							>
								<Edit className="w-5 h-5" />
							</Link>
						</button>
						<button
							className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
							title="Xóa"
						>
							<Trash2 className="w-5 h-5" />
						</button>
						<button
							className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
							title="Lịch sử làm bài"
						>
							<History className="w-5 h-5" />
						</button>
						<button
							className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
							title="Thống kê điểm số"
						>
							<BarChart3 className="w-5 h-5" />
						</button>
					</div>
				</div>

				{/* Nút vào làm bài */}
				<a
					href={`/exam/${exam.id}`}
					target="_blank"
					rel="noopener noreferrer"
					className="
						block text-center
						w-full 
						bg-gradient-to-r from-pink-400 to-rose-400
						text-white font-semibold
						py-3 px-6 rounded-lg
						shadow-md shadow-pink-200/70
						hover:from-pink-500 hover:to-rose-500
						hover:shadow-lg
						transition-all
						active:scale-95
					"
				>
					Xem chi tiết
				</a>
			</div>
		</div>
	);
};

export default MyExamCard;

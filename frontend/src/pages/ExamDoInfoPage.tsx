import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Clock, HelpCircle, PlayCircle, Users } from "lucide-react";
const ExamDoInfoPage = () => {
	const navigate = useNavigate();
	const { examId } = useParams();
	const location = useLocation();
	const { examTitle, duration, questionCount } = location.state || {
		examTitle: "Đề thi không xác định",
		duration: 0,
		questionCount: 0,
	};
	const attemptCount = 2456;

	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-100">
			<div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md text-center">
				{/* Tên đề thi */}
				<h1 className="text-2xl font-bold text-gray-900 mb-6">
					{examTitle}
				</h1>

				{/* Thông tin chung với icon */}
				<div className="space-y-4 mb-8">
					<div className="flex items-center justify-center gap-2 text-gray-700">
						<Clock className="text-pink-500" size={18} />
						<span className="font-medium">Thời gian làm bài:</span>
						<span>{duration} phút</span>
					</div>
					<div className="flex items-center justify-center gap-2 text-gray-700">
						<HelpCircle className="text-blue-500" size={18} />
						<span className="font-medium">Số câu hỏi:</span>
						<span>{questionCount} câu</span>
					</div>
					<div className="flex items-center justify-center gap-2 text-gray-700">
						<Users className="text-green-500" size={18} />
						<span className="font-medium">Số lượt làm đề:</span>
						<span>{attemptCount}</span>
					</div>
				</div>

				{/* Nút làm bài thi */}
				<button
					className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-pink-500 text-white font-semibold hover:bg-pink-600 transition shadow-md"
					onClick={() => navigate(`/exams/${examId}/do`)}
				>
					<PlayCircle size={20} />
					Làm bài thi
				</button>
			</div>
		</div>
	);
};

export default ExamDoInfoPage;

import type { ExamData } from "@/features/common/types/recommendProps";
import BaseRecommendCard from "./BaseCard";
const ExamRecommendCard = ({ data }: { data: ExamData }) => {
	return (
		<BaseRecommendCard data={data} href={`/exams/${data.id}/details`}>
			<div className="flex items-center gap-2">
				<span className="px-2 py-0.5 bg-pink-50 text-pink-600 text-[10px] font-bold rounded uppercase tracking-wider border border-pink-100">
					Quiz
				</span>
				<span className="text-xs font-medium text-slate-600">
					{data.questionCount} câu hỏi • {data.durationMinutes} phút
				</span>
			</div>
		</BaseRecommendCard>
	);
};

export default ExamRecommendCard;

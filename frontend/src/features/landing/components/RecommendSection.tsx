import { type UseQueryResult } from "@tanstack/react-query";
import RecommendSkeletonCard from "./RecommendSkeletonCard";
import RecommendList from "./RecommendList";
import RecommendCard from "./RecommendCard";

// types/recommend.ts
import type { CourseData, QuizData } from "@/features/common/types/data";
import ExamRecommendCard from "./ExamRecommendCard";

type RecommendSectionProps<T> = {
	title: string;
	query: UseQueryResult<T[], Error>;
	CardComponent: React.ComponentType<{ data: T }>;
};

const RecommendSection = <T extends { id: string | number }>({
	title,
	query,
	CardComponent,
}: RecommendSectionProps<T>) => {
	const { data = [], isLoading, isError } = query;

	return (
		<section>
			<h2 className="text-2xl font-bold mb-6 px-12">{title}</h2>

			{isLoading && (
				<div className="flex gap-4 px-12">
					{[...Array(5)].map((_, index) => (
						<RecommendSkeletonCard key={index} />
					))}
				</div>
			)}

			{isError && (
				<div className="px-12 text-red-500">Không thể tải dữ liệu</div>
			)}

			{!isLoading && !isError && (
				<RecommendList datas={data} CardComponent={CardComponent} />
			)}
		</section>
	);
};

export default RecommendSection;

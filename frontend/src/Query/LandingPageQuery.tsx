import { useQuery } from "@tanstack/react-query";
import { getExams } from "../services/examService.ts";
export const useExams = () =>
	useQuery({
		queryKey: ["exams"],
		queryFn: getExams,
		staleTime: 5 * 60 * 1000,
	});

import React, { useCallback, useEffect, useState } from "react";
import WorkspaceQuizHeader from "./WorkspaceExamHeader";
import MyExamList from "@/features/exam/components/MyExamList";
import { useExamStore } from "@/stores/useExamStore";
import { useAuthStore } from "@/stores/useAuthStore";
import api from "@/lib/axios";
import CustomPagination from "@/shared/components/utils/CustomPagination";
import { Outlet } from "react-router-dom";

const WorkspaceExam = () => {
	const [loading, setLoading] = useState(true);

	const accessToken = useAuthStore((s) => s.accessToken);
	const pageSize = 8;
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(0);
	const [exams, setExams] = useState<any[]>([]);

	var examsCount = useExamStore((e) => e.examsCount);

	const fetchExams = useCallback(
		async (filter: string, search: string) => {
			try {
				setLoading(true);
				const response = await api.get(
					`me/exams/?page=${page}&pageSize=${pageSize}&filter=${filter}&search=${search}`,
				);
				setExams(response.data.exams);
				setTotalPages(Math.ceil(response.data.total / pageSize));
			} catch (error) {
				console.error(error);
			} finally {
				setLoading(false);
			}
		},
		[page, pageSize],
	);
	return (
		<div>
			<WorkspaceQuizHeader
				handleFilter={fetchExams}
				examsCount={exams.length}
			/>
			<MyExamList loading={loading} exams={exams}></MyExamList>

			{totalPages > 1 && (
				<div className="mt-6 flex justify-center">
					<CustomPagination
						currentPage={page}
						totalPages={totalPages}
						onChange={setPage}
					/>
				</div>
			)}
		</div>
	);
};

export default WorkspaceExam;

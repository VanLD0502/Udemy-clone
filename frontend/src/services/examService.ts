// services/exam.service.ts
import api from "@/lib/axios";

export const getExams = async () => {
	const res = await api.get("/exams");
	return res.data;
};

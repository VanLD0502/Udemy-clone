import React, { useEffect, useState } from "react";
import {
	Facebook,
	Linkedin,
	Twitter,
	Copy,
	QrCode,
	Check,
	Link as LinkIcon,
	Star,
	Clock,
	ThumbsUp,
	Download,
	Eye,
	type LucideIcon,
} from "lucide-react";
import ExamDetailInformation from "@/features/exam/components/ExamDetail/ExamDetailInfomation";
import ExamDetailDashboard from "@/features/exam/components/ExamDetail/ExamDetailDashboard";
import { useParams } from "react-router-dom";
import { effect } from "zod/v3";
import api from "@/lib/axios";
import { ca } from "zod/v4/locales";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

const ExamDetailPage = () => {
	const { examId } = useParams();
	// dùng useQuery để fetch dữ liệu
	const { data, isLoading, isError } = useQuery({
		queryKey: ["examDetail", examId],
		queryFn: async () => {
			const res = await api.get(`/exams/${examId}`);
			console.log(res.data);

			return res.data;
		},
		enabled: !!examId, // chỉ chạy khi có examId
	});

	if (isLoading) {
		return <div className="p-6 text-center">Đang tải dữ liệu...</div>;
	}
	console.log(data);

	if (isError) {
		return (
			<div className="p-6 text-center text-red-500">Có lỗi xảy ra.</div>
		);
	}

	return (
		<>
			{/* Truyền data xuống các component con nếu cần */}
			<ExamDetailInformation exam={data} />
			<ExamDetailDashboard />
		</>
	);
};

export default ExamDetailPage;

// import React, { useEffect, useState } from "react";
// import {
// 	Share2,
// 	Edit,
// 	Trash2,
// 	History,
// 	BarChart3,
// 	FileText,
// 	Users,
// 	Plus,
// } from "lucide-react";
// import MyExamCard from "./MyExamCard";
// import api from "@/lib/axios";
// import { useAuthStore } from "@/stores/useAuthStore";
// import MyExamCardSkeleton from "./MyExamCardSkeleton";
// import CustomPagination from "@/shared/components/utils/CustomPagination";
// import { useExamStore } from "@/stores/useExamStore";
// import { useNavigate } from "react-router-dom";

// interface MyExamListProps {
// 	loading: boolean;
// 	exams: any[];
// }
// const MyExamList = ({ loading, exams }: MyExamListProps) => {
// 	const navigate = useNavigate();
// 	return (
// 		<div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
// 			<div className="max-w-7xl mx-auto">
// 				{/* Header */}
// 				<div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
// 					<div>
// 						<h1 className="text-4xl font-bold text-gray-800 mb-2">
// 							Đề thi của tôi
// 						</h1>
// 					</div>

// 					<button
// 						onClick={() => navigate("/workspace/exams/create")}
// 						className="
// 							flex items-center justify-center gap-2
// 							bg-pink-400 hover:bg-pink-500
// 							text-white font-semibold
// 							py-3 px-6 rounded-lg
// 							transition-all duration-300
// 							shadow-lg shadow-pink-400/40
// 							hover:shadow-xl hover:shadow-pink-500/40
// 							active:scale-95
// 						"
// 					>
// 						<Plus className="w-5 h-5" />
// 						<span>Tạo đề thi mới</span>
// 					</button>
// 				</div>

// 				{/* Grid list */}
// 				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
// 					{loading ? (
// 						Array.from({ length: 8 }).map((_, i) => (
// 							<MyExamCardSkeleton key={i} />
// 						))
// 					) : exams.length > 0 ? (
// 						exams.map((exam) => (
// 							<MyExamCard key={exam.id} exam={exam} />
// 						))
// 					) : (
// 						<p className="col-span-full text-center text-gray-500">
// 							Bạn chưa có đề thi nào.
// 						</p>
// 					)}
// 				</div>
// 			</div>
// 		</div>
// 	);
// };

// import React from 'react'

const MyExamList = () => {
	return <div>MyExamList</div>;
};

export default MyExamList;

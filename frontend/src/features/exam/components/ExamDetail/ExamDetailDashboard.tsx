import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/components/ui/tabs";
import { Star } from "lucide-react";
import { Leaderboard } from "./LeaderBoard";
import CommentDashboard from "./CommentDashboard";

export function ExamDetailDashboard() {
	const ratingFilters = [
		{ label: "Tat ca", count: 320 },
		{ label: "5 sao", count: 120 },
		{ label: "4 sao", count: 100 },
		{ label: "3 sao", count: 60 },
		{ label: "2 sao", count: 25 },
		{ label: "1 sao", count: 15 },
	];

	const comments = [
		{
			name: "Minh Tuan",
			rating: 5,
			date: "02/02/2026",
			comment: "De thi hay, cau hoi sat de, lam xong thay rat tu tin.",
		},
		{
			name: "Thu Ha",
			rating: 4,
			date: "29/01/2026",
			comment: "Noi dung on, can them vai cau kho de phan loai.",
		},
		{
			name: "Quang Huy",
			rating: 5,
			date: "27/01/2026",
			comment: "Giao dien de dung, cham diem nhanh, rat thich.",
		},
		{
			name: "Ngoc Anh",
			rating: 3,
			date: "20/01/2026",
			comment: "On nhung phan huong dan can ro rang hon mot ti.",
		},
	];

	const leaderboard = [
		{ name: "Dang Khoa", correct: 30 },
		{ name: "Bao Tran", correct: 28 },
		{ name: "Thanh Nhan", correct: 27 },
		{ name: "Lan Phuong", correct: 26 },
		{ name: "Hoang Nam", correct: 25 },
	];

	return (
		<div className="w-full bg-gray-50 py-1">
			<div className="max-w-7xl mx-auto px-4">
				<div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden h-[560px]">
					<Tabs
						defaultValue="mo-ta"
						className="w-full h-full flex flex-col"
					>
						<TabsList className="w-full justify-start bg-white border-b rounded-none h-auto px-6 space-x-8">
							<TabsTrigger
								value="mo-ta"
								className="data-[state=active]:border-pink-500 data-[state=active]:text-pink-600 border-b-2 border-transparent rounded-none bg-transparent px-0 py-4 text-sm font-semibold"
							>
								Mô tả
							</TabsTrigger>
							<TabsTrigger
								value="danh-gia"
								className="data-[state=active]:border-pink-500 data-[state=active]:text-pink-600 border-b-2 border-transparent rounded-none bg-transparent px-0 py-4 text-sm font-semibold"
							>
								Đánh giá
							</TabsTrigger>
							<TabsTrigger
								value="bang-xep-hang"
								className="data-[state=active]:border-pink-500 data-[state=active]:text-pink-600 border-b-2 border-transparent rounded-none bg-transparent px-0 py-4 text-sm font-semibold"
							>
								Bảng xếp hạng
							</TabsTrigger>
							<TabsTrigger
								value="thong-ke"
								className="data-[state=active]:border-pink-500 data-[state=active]:text-pink-600 border-b-2 border-transparent rounded-none bg-transparent px-0 py-4 text-sm font-semibold"
							>
								Thống kê
							</TabsTrigger>
						</TabsList>

						<div className="flex-1 overflow-y-auto px-6 pb-6">
							<TabsContent value="mo-ta" className="mt-6">
								<div className="text-base font-semibold text-gray-900">
									Mô tả
								</div>
							</TabsContent>

							<TabsContent value="danh-gia" className="mt-6">
								<CommentDashboard />
							</TabsContent>

							<TabsContent value="bang-xep-hang" className="mt-6">
								<Leaderboard />
							</TabsContent>

							<TabsContent value="thong-ke" className="mt-6">
								<div className="text-base font-semibold text-gray-900">
									Thong ke
								</div>
							</TabsContent>
						</div>
					</Tabs>
				</div>
			</div>
		</div>
	);
}
export default ExamDetailDashboard;

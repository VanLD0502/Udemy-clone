import React from "react";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/shared/components/ui/carousel";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button"; // Giả sử bạn dùng shadcn button

const ListItems = [
	{
		title: "Tạo câu hỏi cho riêng mình",
		description:
			"Tạo các bộ câu hỏi tùy chỉnh để luyện tập và kiểm tra kiến thức của bạn.",
		action: "Tạo ngay",
		image: "1.png",
		color: "from-blue-600 to-indigo-700", // Gradient Blue
	},
	{
		title: "Thỏa sức sáng tạo",
		description:
			"Được trải nghiệm nhiều bộ đề đa dạng thỏa sở thích đam mê",
		action: "Khám phá ngay",
		image: "2.png",
		color: "from-purple-600 to-pink-600", // Gradient Purple/Pink
	},
	{
		title: "Làm chủ teamwork",
		description:
			"Hợp tác với bạn bè để cùng nhau vượt qua các thử thách kiến thức.",
		action: "Tạo workspace cùng team",
		image: "3.png",
		color: "from-emerald-500 to-teal-700", // Gradient Green/Teal
	},
	{
		title: "Đăng kí trở thành hội viên",
		description:
			"Trở thành hội viên để tận hưởng những ưu đãi và tính năng đặc biệt.",
		action: "Đăng kí hội viên",
		image: "4.jpg",
		color: "from-orange-500 to-rose-500", // Gradient Warm
	},
];

const InfoCarousel = () => {
	return (
		<div className="flex justify-center items-center w-full">
			{/* Tăng max-w để có không gian cho bố cục Trái-Phải */}
			<Carousel className=" max-w-5xl w-full px-0">
				<CarouselContent className="px-0">
					{ListItems.map((item, idx) => (
						<CarouselItem key={idx} className="w-full">
							<Card className="border-none shadow-xl overflow-hidden px-0">
								<CardContent
									className={`p-0 bg-gradient-to-br ${item.color}`}
								>
									<div className="flex flex-col md:flex-row items-center min-h-[400px]">
										{/* BÊN TRÁI: NỘI DUNG */}
										<div className="flex-1 p-8 md:p-12 text-white space-y-6">
											<h2 className="text-3xl md:text-4xl font-bold leading-tight">
												{item.title}
											</h2>
											<p className="text-lg text-white/80 max-w-md">
												{item.description}
											</p>
											<Button
												variant="secondary"
												className="font-semibold px-8 py-6 text-lg hover:scale-105 transition-transform"
											>
												{item.action}
											</Button>
										</div>

										{/* BÊN PHẢI: HÌNH ẢNH */}
										<div className="flex-1 w-full h-full p-4 flex justify-center items-center">
											<img
												src={item.image}
												alt={item.title}
												className="w-full max-w-[350px] object-contain drop-shadow-2xl"
												// Nếu chưa có ảnh thật, dùng tạm placeholder bên dưới:
											/>
										</div>
									</div>
								</CardContent>
							</Card>
						</CarouselItem>
					))}
				</CarouselContent>
				<CarouselPrevious className="hidden md:flex" />
				<CarouselNext className="hidden md:flex" />
			</Carousel>
		</div>
	);
};

export default InfoCarousel;

import { useEffect, useState } from "react";
import type { CourseData, QuizData } from "@/features/common/types/data.ts";
import RecommendCard from "./RecommendCard"; // Component bạn vừa tạo ở trên
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
	type CarouselApi,
} from "@/shared/components/ui/carousel";

type RecommendListProps<T> = {
	datas: T[];
	CardComponent: React.ComponentType<{ data: T }>;
};
const RecommendList = <T extends { id: string | number }>({
	datas,
	CardComponent,
}: RecommendListProps<T>) => {
	const [api, setApi] = useState<CarouselApi>();
	const [canScrollPrev, setCanScrollPrev] = useState(false);
	const [canScrollNext, setCanScrollNext] = useState(true);

	// Lắng nghe sự kiện thay đổi của Carousel để cập nhật trạng thái nút
	useEffect(() => {
		if (!api) return;

		const onSelect = () => {
			setCanScrollPrev(api.canScrollPrev());
			setCanScrollNext(api.canScrollNext());
		};

		api.on("select", onSelect);
		api.on("reInit", onSelect); // Cần thiết khi dữ liệu hoặc kích thước màn hình thay đổi

		return () => {
			api.off("select", onSelect);
			api.off("reInit", onSelect);
		};
	}, [api]);

	if (!datas || datas.length === 0) return null;

	return (
		<div className="w-full px-12">
			{" "}
			{/* Thêm padding để không bị nút đè lên card */}
			<Carousel
				opts={{
					align: "start",
					slidesToScroll: 5, // Cốt lõi ở đây: bấm một phát nhảy 5 cái
					containScroll: "trimSnaps", // Thuật toán tự bù trừ nếu không đủ 5 item cuối
					loop: false,
				}}
				className="w-full"
			>
				<CarouselContent className="-ml-4">
					{" "}
					{/* Khoảng cách âm để bù cho padding item */}
					{datas.map((data) => (
						<CarouselItem
							key={data.id}
							className="pl-4 md:basis-1/3 lg:basis-1/5" // Quan trọng: 1/5 để hiện 5 cái trên PC
						>
							<div className="p-1">
								<CardComponent data={data} />
							</div>
						</CarouselItem>
					))}
				</CarouselContent>

				{/* Nút điều hướng */}
				<CarouselPrevious className="-left-6 h-10 w-10 border-pink-200 text-pink-500 hover:bg-pink-50 hover:text-pink-600" />
				<CarouselNext className="-right-6 h-10 w-10 border-pink-200 text-pink-500 hover:bg-pink-50 hover:text-pink-600" />
			</Carousel>
		</div>
	);
};

export default RecommendList;

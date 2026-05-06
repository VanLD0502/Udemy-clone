import CourseCard from "./CourseCard";

interface CourseListProps {
	title: string;
	courses?: any[]; // Thay thế bằng Interface Course của bạn
}

const CourseCardList = ({ title, courses = [] }: CourseListProps) => {
	console.log("CourseCardList rendered with courses:", courses);
	return (
		<section className="py-16 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
			<div className="container mx-auto px-4 lg:px-8">
				{/* Header - Chỉ giữ lại tiêu đề truyền từ ngoài vào */}
				<div className="mb-10 flex justify-between items-center">
					<h2 className="text-3xl font-bold text-slate-900 dark:text-white">
						{title}
					</h2>
					<button className="text-blue-600 font-bold hover:underline text-sm">
						See All
					</button>
				</div>

				{/* Horizontal Scroll Container */}
				{/* hide-scroll là class tùy biến để ẩn thanh scrollbar (xem CSS bên dưới) */}
				<div className="flex overflow-x-auto pb-8 gap-6 snap-x snap-mandatory -mx-4 px-4 lg:mx-0 lg:px-0 hide-scroll">
					{courses.map((course) => (
						<CourseCard key={course.id} course={course} />
					))}
				</div>
			</div>
		</section>
	);
};

export default CourseCardList;

import React from "react";
import { Link } from "react-router-dom";

interface Category {
	id: string | number;
	name: string;
	slug: string;
}

interface CategoryItemProps {
	category: Category;
	subcategories?: Category[];
}

const CategoryItem = ({ category, subcategories = [] }: CategoryItemProps) => {
	return (
		<div className="group relative">
			{/* Thẻ Category chính */}
			<Link
				to={`/courses/${category.slug}`}
				className="block px-4 py-2 text-[14px] font-bold text-slate-700 dark:text-slate-300 hover:text-primary dark:hover:text-white transition-all whitespace-nowrap relative after:absolute after:bottom-1 after:left-1/2 after:w-0 after:h-0.5 after:bg-primary after:transition-all group-hover:after:w-4 group-hover:after:left-[calc(50%-8px)]"
			>
				{category.name}
			</Link>

			{/* Dropdown Menu: Sử dụng container w-full kết hợp flex justify-center để căn giữa tuyệt đối */}
			{subcategories.length > 0 && (
				<div
					className="absolute z-50 top-full left-0 w-full pt-2
                                invisible opacity-0 group-hover:visible group-hover:opacity-100 
                                translate-y-2 group-hover:translate-y-0
                                transition-all duration-300 ease-out flex justify-center"
				>
					<div className="bg-white dark:bg-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-slate-700 rounded-full p-1.5 flex items-center gap-1 whitespace-nowrap w-max">
						{subcategories.map((sub) => (
							<Link
								key={sub.id}
								to={`/courses/${category.slug}/${sub.slug}`}
								className="text-[12px] px-4 py-1.5 rounded-full text-slate-600 dark:text-slate-400 hover:bg-primary hover:text-white transition-all font-semibold"
							>
								{sub.name}
							</Link>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default CategoryItem;

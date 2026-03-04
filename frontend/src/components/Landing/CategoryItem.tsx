import React from "react";

interface Category {
	id: string | number;
	name: string;
}

interface CategoryItemProps {
	category: Category;
	subcategories?: Category[];
}

const CategoryItem = ({ category, subcategories = [] }: CategoryItemProps) => {
	return (
		<div className="group relative">
			{/* Thẻ hiển thị tên Category chính */}
			<a
				href={`/category/${category.id}`}
				className="block bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm 
                           border border-slate-200 dark:border-slate-700 
                           transition-all duration-300 ease-out
                           hover:shadow-md hover:-translate-y-1 
                           flex items-center justify-center text-center h-full min-h-[100px]"
			>
				<h3 className="font-bold text-slate-900 dark:text-white text-lg group-hover:text-blue-600 transition-colors">
					{category.name}
				</h3>
			</a>

			{/* Thẻ Div chứa danh sách subcategories - Chỉ hiện khi hover */}
			{subcategories.length > 0 && (
				<div
					className="absolute z-20 top-[90%] left-0 right-0 
                                invisible opacity-0 group-hover:visible group-hover:opacity-100 group-hover:top-full
                                transition-all duration-300 ease-in-out pt-2"
				>
					<div className="bg-white dark:bg-slate-700 shadow-xl border border-slate-100 dark:border-slate-600 rounded-lg p-3 flex flex-wrap gap-2 justify-center">
						{subcategories.map((sub) => (
							<a
								key={sub.id}
								href={`/category/${sub.id}`}
								className="text-xs px-3 py-1.5 rounded-md bg-slate-50 dark:bg-slate-800 
                                         text-slate-600 dark:text-slate-300 hover:bg-blue-500 hover:text-white 
                                         transition-colors border border-slate-100 dark:border-slate-600"
							>
								{sub.name}
							</a>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default CategoryItem;

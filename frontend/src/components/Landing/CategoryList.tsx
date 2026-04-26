import React from "react";
import CategoryItem from "./CategoryItem";

interface CategoryListProps {
	categories: any[];
}

const CategoryList = ({ categories }: CategoryListProps) => {
	return (
		<nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-16 z-40 transition-all">
			<div className="container mx-auto px-4 lg:px-8">
				<div className="flex items-center justify-center gap-4 py-2 flex-wrap">
					{categories.map((item) => (
						<CategoryItem
							key={item.id}
							category={{ 
								id: item.id, 
								name: item.name,
								slug: item.slug
							}}
							subcategories={item.subCategories}
						/>
					))}
				</div>
			</div>
		</nav>
	);
};

export default CategoryList;

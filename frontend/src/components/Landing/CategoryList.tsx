import React from "react";
import CategoryItem from "./CategoryItem"; // Giả sử bạn để cùng thư mục

const MOCK_CATEGORIES = [
	{
		category: { id: 1, name: "Design" },
		subcategories: [
			{ id: 101, name: "Figma" },
			{ id: 102, name: "Photoshop" },
			{ id: 103, name: "UI/UX" },
		],
	},
	{
		category: { id: 2, name: "Development" },
		subcategories: [
			{ id: 201, name: "Python" },
			{ id: 202, name: "React" },
			{ id: 203, name: "Java" },
		],
	},
	{
		category: { id: 3, name: "Marketing" },
		subcategories: [
			{ id: 301, name: "SEO" },
			{ id: 302, name: "Social Media" },
			{ id: 303, name: "Ads" },
		],
	},
	{
		category: { id: 4, name: "IT & Software" },
		subcategories: [
			{ id: 401, name: "AWS" },
			{ id: 402, name: "Cyber Security" },
			{ id: 201, name: "Python" },
		],
	},
];

const CategoryList = () => {
	return (
		<section className="py-16 bg-slate-50 dark:bg-slate-900/20">
			<div className="container mx-auto px-4 lg:px-8">
				{/* Header Section */}
				<div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
					<div className="max-w-2xl text-left">
						<h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
							Top Categories
						</h2>
						<p className="text-slate-600 dark:text-slate-400">
							Explore our most popular topics and find the right
							course for you.
						</p>
					</div>

					<a
						href="/categories"
						className="text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-1 group transition-all"
					>
						View all categories
						<span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">
							arrow_forward
						</span>
					</a>
				</div>

				{/* Grid Section - Thay thế đoạn code HTML tĩnh bằng CategoryItem */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
					{MOCK_CATEGORIES.map((item) => (
						<CategoryItem
							key={item.category.id}
							category={item.category}
							subcategories={item.subcategories}
						/>
					))}
				</div>
			</div>
		</section>
	);
};

export default CategoryList;

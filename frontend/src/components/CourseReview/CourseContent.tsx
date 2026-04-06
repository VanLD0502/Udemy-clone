import React from "react";

const CourseContent = () => {
	return (
		<div className="flex flex-col px-6 lg:px-12 py-6 max-w-5xl mx-auto w-full">
			<h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">
				3. React Architecture Principles
			</h1>
			<p className="text-slate-500 dark:text-slate-400 mb-6">
				Section 1 • Lesson 3
			</p>

			{/* Tabs */}
			<div className="border-b border-slate-200 dark:border-slate-800 mb-8">
				<nav aria-label="Tabs" className="flex gap-8">
					<button
						aria-current="page"
						className="border-b-2 border-primary py-4 text-sm font-bold text-primary"
					>
						Overview
					</button>
					<button className="border-b-2 border-transparent py-4 text-sm font-medium text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 transition-colors">
						Q&A
					</button>
					<button className="border-b-2 border-transparent py-4 text-sm font-medium text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 transition-colors">
						Notes
					</button>
					<button className="border-b-2 border-transparent py-4 text-sm font-medium text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 transition-colors">
						Announcements
					</button>
				</nav>
			</div>

			{/* Tab Content: Overview */}
			<div className="space-y-8 animate-fade-in pb-20">
				<section>
					<h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
						About this lesson
					</h3>
					<p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
						In this lesson, we dive deep into the fundamental
						architectural patterns that distinguish a good React
						application from a great one. We'll explore component
						composition, state lifting, and how to effectively
						manage side effects without cluttering your UI logic.
					</p>
					<p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mt-4">
						By the end of this video, you will be able to refactor a
						monolithic component into smaller, reusable pieces that
						are easier to test and maintain.
					</p>
				</section>

				<section className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div className="p-5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
						<h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
							<span className="material-symbols-outlined text-primary">
								school
							</span>
							Skills you'll learn
						</h4>
						<div className="flex flex-wrap gap-2 mt-3">
							<span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-semibold">
								React Hooks
							</span>
							<span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-semibold">
								State Management
							</span>
							<span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-semibold">
								Clean Code
							</span>
						</div>
					</div>

					<div className="p-5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
						<h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
							<span className="material-symbols-outlined text-primary">
								description
							</span>
							Resources
						</h4>
						<ul className="space-y-2 mt-3">
							<li>
								<a
									className="flex items-center gap-2 text-sm text-primary hover:underline"
									href="#"
								>
									<span className="material-symbols-outlined text-lg">
										download
									</span>
									Starter_Code.zip
								</a>
							</li>
							<li>
								<a
									className="flex items-center gap-2 text-sm text-primary hover:underline"
									href="#"
								>
									<span className="material-symbols-outlined text-lg">
										open_in_new
									</span>
									React Documentation: Composition
								</a>
							</li>
						</ul>
					</div>
				</section>

				{/* Instructor Bio */}
				<section className="flex items-start gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
					<div
						className="bg-center bg-no-repeat bg-cover rounded-full size-12 shrink-0"
						style={{
							backgroundImage:
								'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCiBlUvFqVv333qqv56Nkc1UXECNkNA4y5AH3GiegbLLUVu9UbZzu4nlm_F5Jw6APsU05haUj2C5-3Q4WjjxqcFrp5L51YOkU4I6Sawod9MQzWWO3H909-oHVHVsNyHXlI9Qz9-T2yqL4IXjHnqRviVVTKpI1jnw-QPDs5zaTuqbOiC8I0AziJxg-U0zsnFrXzrfiqha91JUYU7XplcJ6COfQccJPdYgKuO8zE9oVlJ4-2oSF5s0Ew1UZ4ztqSdNzhV5iPeFRWv603a")',
						}}
					></div>
					<div>
						<h4 className="text-sm font-bold text-slate-900 dark:text-white">
							Marcus Chen
						</h4>
						<p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
							Senior Frontend Engineer @ TechFlow
						</p>
						<p className="text-sm text-slate-600 dark:text-slate-300">
							Marcus has been building web applications for over
							10 years and specializes in large-scale React
							architectures.
						</p>
					</div>
				</section>
			</div>
		</div>
	);
};

export default CourseContent;

import React from "react";

const LandingFooter = () => {
	return (
		<footer className="bg-background-light dark:bg-background-dark border-t border-slate-200 dark:border-slate-800 pt-16 pb-8 text-sm">
			<div className="container mx-auto px-4 lg:px-8">
				<div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
					<div className="flex flex-col gap-3">
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							LearnSphere Business
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Teach on LearnSphere
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Get the app
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							About us
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Contact us
						</a>
					</div>
					<div className="flex flex-col gap-3">
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Careers
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Blog
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Help and Support
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Affiliate
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Investors
						</a>
					</div>
					<div className="flex flex-col gap-3">
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Terms
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Privacy policy
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Cookie settings
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Sitemap
						</a>
						<a
							className="text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							href="#"
						>
							Accessibility statement
						</a>
					</div>
					<div className="flex flex-col gap-4">
						<button className="flex items-center gap-2 border border-slate-300 dark:border-slate-700 px-4 py-2 rounded text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors w-fit">
							<span className="material-symbols-outlined text-lg">
								language
							</span>
							<span>English</span>
						</button>
					</div>
				</div>
				<div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t border-slate-200 dark:border-slate-800">
					<div className="flex items-center gap-2 text-primary font-bold text-lg">
						<span className="material-symbols-outlined">school</span>
						<span>LearnSphere</span>
					</div>
					<div className="text-slate-500 text-xs">
						© 2024 LearnSphere, Inc.
					</div>
				</div>
			</div>
		</footer>
	);
};

export default LandingFooter;

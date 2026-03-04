import React from "react";

const CourseReviews = () => {
	return (
		<div className="mb-12" id="reviews">
			<h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
				<span className="material-symbols-outlined text-yellow-500 fill-current">
					star
				</span>
				4.8 course rating • 15K reviews
			</h2>
			<div className="grid md:grid-cols-2 gap-8">
				{/* <!-- Review Item 1 --> */}
				<div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
					<div className="flex items-center gap-4 mb-4">
						<div className="size-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
							SM
						</div>
						<div>
							<h4 className="font-bold text-slate-900 text-sm">
								Sarah Mitchell
							</h4>
							<div className="flex gap-1 text-yellow-500">
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
							</div>
						</div>
						<span className="ml-auto text-xs text-slate-400">
							2 days ago
						</span>
					</div>
					<p className="text-sm text-slate-700 leading-relaxed">
						Absolutely the best React course I've taken. John
						explains everything so clearly. The projects are
						actually useful and look great in my portfolio. Highly
						recommend!
					</p>
				</div>
				{/* <!-- Review Item 2 --> */}
				<div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
					<div className="flex items-center gap-4 mb-4">
						<div className="size-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
							DR
						</div>
						<div>
							<h4 className="font-bold text-slate-900 text-sm">
								David Ross
							</h4>
							<div className="flex gap-1 text-yellow-500">
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star_half
								</span>
							</div>
						</div>
						<span className="ml-auto text-xs text-slate-400">
							1 week ago
						</span>
					</div>
					<p className="text-sm text-slate-700 leading-relaxed">
						Great content, very deep dive into hooks. I wish there
						was a bit more on testing, but otherwise perfect.
					</p>
				</div>
				{/* <!-- Review Item 3 --> */}
				<div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
					<div className="flex items-center gap-4 mb-4">
						<div className="size-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
							EL
						</div>
						<div>
							<h4 className="font-bold text-slate-900 text-sm">
								Emily Lee
							</h4>
							<div className="flex gap-1 text-yellow-500">
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
							</div>
						</div>
						<span className="ml-auto text-xs text-slate-400">
							2 weeks ago
						</span>
					</div>
					<p className="text-sm text-slate-700 leading-relaxed">
						I came from Vue background and this course made the
						transition seamless. The Redux section is gold.
					</p>
				</div>
				{/* <!-- Review Item 4 --> */}
				<div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
					<div className="flex items-center gap-4 mb-4">
						<div className="size-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
							MK
						</div>
						<div>
							<h4 className="font-bold text-slate-900 text-sm">
								Michael King
							</h4>
							<div className="flex gap-1 text-yellow-500">
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] fill-current">
									star
								</span>
								<span className="material-symbols-outlined text-[16px] text-slate-300">
									star
								</span>
							</div>
						</div>
						<span className="ml-auto text-xs text-slate-400">
							3 weeks ago
						</span>
					</div>
					<p className="text-sm text-slate-700 leading-relaxed">
						Solid course. A bit fast-paced in the beginning but
						slows down nicely for the complex topics.
					</p>
				</div>
			</div>
			<button className="mt-8 border border-slate-900 text-slate-900 font-bold py-2 px-4 rounded hover:bg-slate-100 transition-colors text-sm">
				Show all reviews
			</button>
		</div>
	);
};

export default CourseReviews;

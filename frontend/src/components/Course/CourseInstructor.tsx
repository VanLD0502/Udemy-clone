const CourseInstructor = () => {
	return (
		<div className="mb-10" id="instructor">
			<h2 className="text-2xl font-bold text-slate-900 mb-6">
				Instructor
			</h2>
			<a
				className="text-primary font-bold text-lg underline mb-1 block"
				href="#"
			>
				John Doe
			</a>
			<p className="text-slate-600 text-sm mb-4">
				Senior Software Engineer &amp; Instructor
			</p>
			<div className="flex items-center gap-6 mb-4">
				<img
					className="size-28 rounded-full object-cover border-2 border-slate-100 shadow-sm"
					data-alt="Portrait of John Doe instructor"
					src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRDcNSAg-X7IBUewu54UCDBtffKkJk_NnW67dIBuFUvEZqUuy4t8k8t7DEJe4I0dYJxv1W_8p-0B9qaRLNuA8MSNNG81WAwmtldqQ61nnUMfiD-n_zKMkByBxpHWWA8ryrDGcs8w8kuTnnungZ6XKiagYznMZbAexO-VO4fNmnC44KAr4rkIYKyEyEIP2WmEykjIXVRkwc0ZONe-c4rA7yYrB1eOJBUWnd2Fep8HUERHVo8MHn6WNnTrL3fp2lfZUUVKoa2oWvx0-H"
				/>
				<ul className="space-y-2 text-sm text-slate-600">
					<li className="flex items-center gap-2">
						<span className="material-symbols-outlined text-[18px] fill-current">
							star
						</span>
						4.7 Instructor Rating
					</li>
					<li className="flex items-center gap-2">
						<span className="material-symbols-outlined text-[18px] fill-current">
							reviews
						</span>
						32,109 Reviews
					</li>
					<li className="flex items-center gap-2">
						<span className="material-symbols-outlined text-[18px] fill-current">
							group
						</span>
						150,000 Students
					</li>
					<li className="flex items-center gap-2">
						<span className="material-symbols-outlined text-[18px] fill-current">
							play_circle
						</span>
						8 Courses
					</li>
				</ul>
			</div>
			<div className="prose text-sm text-slate-700 max-w-none">
				<p className="mb-2">
					Hi, I'm John! I'm a passionate software engineer with over
					10 years of experience in web development. I've worked with
					companies like Google and Amazon, building scalable
					applications used by millions.
				</p>
				<p>
					My passion is teaching. I love breaking down complex topics
					into simple, digestible lessons that anyone can understand.
					My goal is to help you become the best developer you can be.
				</p>
			</div>
		</div>
	);
};

export default CourseInstructor;

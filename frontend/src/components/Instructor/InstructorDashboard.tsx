import React from "react";
import { useNavigate } from "react-router-dom";

const InstructorDashboard = () => {
	const navigate = useNavigate();
	const handleCreateCourse = () => {};
	return (
		<div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 font-display">
			<div className="flex min-h-screen">
				<aside className="w-64 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
					<div className="flex flex-col h-full">
						<div className="p-6 flex items-center gap-3">
							<div className="size-10 bg-primary rounded-xl flex items-center justify-center text-white">
								<span className="material-symbols-outlined text-2xl">
									school
								</span>
							</div>
							<div>
								<h1 className="text-lg font-bold leading-none tracking-tight">
									EduAdmin
								</h1>
								<p className="text-xs text-slate-500 dark:text-slate-400">
									Management Suite
								</p>
							</div>
						</div>
						<nav className="flex-1 px-4 space-y-1">
							<a
								className="flex items-center gap-3 px-3 py-2.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
								href="#"
							>
								<span className="material-symbols-outlined">
									dashboard
								</span>
								<span className="text-sm font-medium">
									Dashboard
								</span>
							</a>
							<a
								className="flex items-center gap-3 px-3 py-2.5 bg-primary/10 text-primary rounded-xl transition-colors"
								href="#"
							>
								<span className="material-symbols-outlined active-fill">
									book_5
								</span>
								<span className="text-sm font-semibold">
									Courses
								</span>
							</a>
							<div className="pt-2">
								<div className="flex items-center gap-3 px-3 py-2.5 text-slate-600 dark:text-slate-400">
									<span className="material-symbols-outlined">
										forum
									</span>
									<span className="text-sm font-medium">
										Communications
									</span>
								</div>
								<div className="ml-9 mt-1 space-y-1">
									<a
										className="block px-3 py-1.5 text-sm text-slate-500 dark:text-slate-500 hover:text-primary transition-colors"
										href="#"
									>
										Messages
									</a>
									<a
										className="block px-3 py-1.5 text-sm text-slate-500 dark:text-slate-500 hover:text-primary transition-colors"
										href="#"
									>
										Announcements
									</a>
									<a
										className="block px-3 py-1.5 text-sm text-slate-500 dark:text-slate-500 hover:text-primary transition-colors"
										href="#"
									>
										Feedback
									</a>
								</div>
							</div>
							<a
								className="flex items-center gap-3 px-3 py-2.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
								href="#"
							>
								<span className="material-symbols-outlined">
									group
								</span>
								<span className="text-sm font-medium">
									Users
								</span>
							</a>
							<a
								className="flex items-center gap-3 px-3 py-2.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
								href="#"
							>
								<span className="material-symbols-outlined">
									settings
								</span>
								<span className="text-sm font-medium">
									Settings
								</span>
							</a>
						</nav>
						<div className="p-4 border-t border-slate-200 dark:border-slate-800">
							<button className="flex w-full items-center gap-3 px-3 py-2.5 text-slate-500 hover:text-red-500 transition-colors">
								<span className="material-symbols-outlined">
									logout
								</span>
								<span className="text-sm font-medium">
									Logout
								</span>
							</button>
						</div>
					</div>
				</aside>
				<main className="flex-1 flex flex-col min-w-0 overflow-hidden">
					<header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 px-8 flex items-center justify-between">
						<div className="flex items-center flex-1 max-w-md">
							<div className="relative w-full">
								<span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">
									search
								</span>
								<input
									className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-xl pl-11 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary/20"
									placeholder="Search courses, instructors..."
									type="text"
								/>
							</div>
						</div>
						<div className="flex items-center gap-4">
							<button className="size-10 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 relative">
								<span className="material-symbols-outlined">
									notifications
								</span>
								<span className="absolute top-2 right-2 size-2 bg-primary rounded-full border-2 border-white dark:border-slate-900"></span>
							</button>
							<div className="h-8 w-px bg-slate-200 dark:border-slate-800"></div>
							<div className="flex items-center gap-3">
								<div className="text-right hidden sm:block">
									<p className="text-sm font-semibold leading-none">
										Alex Rivera
									</p>
									<p className="text-xs text-slate-500">
										Administrator
									</p>
								</div>
								<div className="size-10 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-slate-700">
									<img
										className="w-full h-full object-cover"
										data-alt="Profile photo of the admin user"
										src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9ieR-mJZ0JOdBvOfRgXGYO_aRs1wtNZBwijeDoLoBOyK2JeueIR8IPDZDPstNR26sEk_Z4aBZtf-8xzekV9Krv-2JJbzDYJkXVYVqWOhFhGMIBTEqDKZy2QfGKcp3cwKi1O9StT3QVZ3s0mzRY6bZ1NLOUhWWlCkzvfSgv3aKCeKufwHe2cloL_3o0udgpTDqaXmQSIhWAjNCeRJ2zkLp_nVXUu1jowHTPi5kaXAV9F_2at8cCSlVcH2UQmNumfZGxM5kfoABoyFj"
									/>
								</div>
							</div>
						</div>
					</header>
					<div className="flex-1 overflow-y-auto p-8">
						<div className="flex items-center justify-between mb-8">
							<div>
								<h2 className="text-3xl font-extrabold tracking-tight">
									Courses
								</h2>
								<p className="text-slate-500 dark:text-slate-400 mt-1">
									Manage and track your platform's learning
									curriculum
								</p>
							</div>
							<button
								className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
								onClick={() => navigate("instructor/")}
							>
								<span className="material-symbols-outlined text-xl">
									add
								</span>
								Create Course
							</button>
						</div>
						<div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
							<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl">
								<p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
									Total Courses
								</p>
								<p className="text-2xl font-black mt-1">128</p>
							</div>
							<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl">
								<p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
									Active Now
								</p>
								<p className="text-2xl font-black mt-1 text-green-500">
									94
								</p>
							</div>
							<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl">
								<p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
									In Review
								</p>
								<p className="text-2xl font-black mt-1 text-amber-500">
									12
								</p>
							</div>
							<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl">
								<p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
									Archived
								</p>
								<p className="text-2xl font-black mt-1 text-slate-400">
									22
								</p>
							</div>
						</div>
						<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
							<div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
								<div className="flex gap-4">
									<button className="text-sm font-bold border-b-2 border-primary pb-1 text-primary">
										All
									</button>
									<button className="text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 pb-1">
										Published
									</button>
									<button className="text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 pb-1">
										Drafts
									</button>
								</div>
								<button className="text-sm font-medium flex items-center gap-2 text-slate-600 dark:text-slate-400">
									<span className="material-symbols-outlined text-lg">
										filter_list
									</span>
									Filter
								</button>
							</div>
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="bg-slate-50 dark:bg-slate-800/50 text-xs font-bold text-slate-500 uppercase tracking-wider">
										<th className="px-6 py-4">
											Course Details
										</th>
										<th className="px-6 py-4">
											Instructor
										</th>
										<th className="px-6 py-4">Status</th>
										<th className="px-6 py-4">Students</th>
										<th className="px-6 py-4 text-right">
											Actions
										</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-slate-200 dark:divide-slate-800">
									<tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
										<td className="px-6 py-4">
											<div className="flex items-center gap-4">
												<div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
													<img
														className="w-full h-full object-cover opacity-80"
														data-alt="Abstract coding background for computer science course"
														src="https://lh3.googleusercontent.com/aida-public/AB6AXuATyea-K1y_ovUi8WW4NNFSrNez-aB9B_NVmKIheIZS2yoUVB_btq1SsriX6zWTpA3upN6GvEH5bruFZRiyrFEH2bymoEtSEBxlwXfc2bPgOpKl4jUo4zAvi0sI6FJ3mFlt8rb0-EyOZ8H4bvbabS7UlTQkggrJ_w6sme6Rp3YBp5UW26x1rUHtz2SLJ_jG94wFBy6RHps9pr3k2fmTXgzSyEfvnjV7I71UXqxsNvAhMKB_f9_UDPRfARbJu9GSD1pEffsj69lL7VPX"
													/>
												</div>
												<div>
													<p className="font-bold text-sm">
														Intro to Computer
														Science
													</p>
													<p className="text-xs text-slate-500 mt-0.5">
														Updated 2 days ago
													</p>
												</div>
											</div>
										</td>
										<td className="px-6 py-4">
											<div className="flex items-center gap-2">
												<div className="size-6 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
													<img
														className="w-full h-full object-cover"
														data-alt="Portrait of instructor Dr. Michael Chen"
														src="https://lh3.googleusercontent.com/aida-public/AB6AXuBYkeZ0CmhrWdNynlZv_IrsyiyeXxHWOa-HzlSlQE4NW1kXTdI6M76t99I4lJkspNsfwElEE4iTp9xtIuQohwSqinXf93BMw48w9lW0P_HY0SdPlMxdAmV_oQ6paW--0QKrybLUd9xdWqXES-CvCh2UXKdVSf61VPQ6cOrh9XaMnXR1iVf3RHADDtE36QG0KBrAfZ7ZVe206TCt37_VypPBk5XFBKBjXo7obSfVbqIx4rP4D91E1uQyGTTV1P9V9KeEBhVDs_hVJP6D"
													/>
												</div>
												<span className="text-sm font-medium">
													Dr. Michael Chen
												</span>
											</div>
										</td>
										<td className="px-6 py-4">
											<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400">
												Published
											</span>
										</td>
										<td className="px-6 py-4 text-sm font-medium">
											1,240
										</td>
										<td className="px-6 py-4 text-right">
											<div className="flex items-center justify-end gap-2">
												<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
													<span className="material-symbols-outlined text-xl">
														edit
													</span>
												</button>
												<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
													<span className="material-symbols-outlined text-xl">
														more_vert
													</span>
												</button>
											</div>
										</td>
									</tr>
									<tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
										<td className="px-6 py-4">
											<div className="flex items-center gap-4">
												<div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
													<img
														className="w-full h-full object-cover opacity-80"
														data-alt="Modern data visualization graphics for analytics course"
														src="https://lh3.googleusercontent.com/aida-public/AB6AXuD_jzA_hHZH2SyM7dxO-2YF-RtdL0_d8xfn_RTQqOL5hbhgaDE5EW0UXfdQup713hBe8RDHbl_OQS3qaqtH-HA0liugZRAm_eqUxfIiL9QzWtpYgd4SF5PvBzIyENbuQeaZY01Yf03VZayJ8FVHah3Zs88-m8RnlTMN3yQTh4MPxkaim70Wc9GvRiDLmGDNzLrZIcqPYn0_yGmiII-nIedWDUmJwOeYj01KLj7jxWQq8WhpOfMl1GAC1jnEY_U_R0B-hNK1Ky6_EIaW"
													/>
												</div>
												<div>
													<p className="font-bold text-sm">
														Advanced Data Analytics
													</p>
													<p className="text-xs text-slate-500 mt-0.5">
														Updated 5 days ago
													</p>
												</div>
											</div>
										</td>
										<td className="px-6 py-4">
											<div className="flex items-center gap-2">
												<div className="size-6 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
													<img
														className="w-full h-full object-cover"
														data-alt="Portrait of instructor Prof. Sarah Jenkins"
														src="https://lh3.googleusercontent.com/aida-public/AB6AXuCa5OTnKR3BqrSBXwdKIFcDB5ggwMDeu5fG6vASeRXEFTIbh59KzkRYdWA6-T8EC8jMKyh0k5qtm8pzz6NzWlIHPZtmL2ENtHlQi6Q0ZLtcSNnIDvyBao9WrW8-A28Wzp0sMuJs-_mOXMQq36vl4ff7dBF03rTBK8Cj9BfHJfYR4Vu668hxwa487r7r-kWtQ9mMsVYe9yPuXO3AKAIx4ftQNetyzMaW5cwXa5Dlq4K7Pe2uRVz9XnxMiqhW9U_6vZnqbmU5qUG8UdDF"
													/>
												</div>
												<span className="text-sm font-medium">
													Prof. Sarah Jenkins
												</span>
											</div>
										</td>
										<td className="px-6 py-4">
											<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
												In Review
											</span>
										</td>
										<td className="px-6 py-4 text-sm font-medium">
											850
										</td>
										<td className="px-6 py-4 text-right">
											<div className="flex items-center justify-end gap-2">
												<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
													<span className="material-symbols-outlined text-xl">
														edit
													</span>
												</button>
												<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
													<span className="material-symbols-outlined text-xl">
														more_vert
													</span>
												</button>
											</div>
										</td>
									</tr>
									<tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
										<td className="px-6 py-4">
											<div className="flex items-center gap-4">
												<div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
													<img
														className="w-full h-full object-cover opacity-80"
														data-alt="Digital illustration for UI/UX design course"
														src="https://lh3.googleusercontent.com/aida-public/AB6AXuD0Fq19JjIvBDIUX4jjOF1IPQC0dw4Oxj5LhTSkfxJ9GKU16iPQ6TMAYEP2E0XjfpgmqbMr7AEf6bjxJTJX-XwXu8_TGNf52AQ8frNp8kSHbPjwprxpp2WirpLNAzWDdcmIc0XNOLtWaYwVkSGQu8Md14TCYL5f-GpGa355KU1RCHd_4BNPd6z3nlDQSaTt0c3gYJesesygFFDjaLZiZeHqjrkX0IXRwE9etB15B_7do9pYBhqwW45k7HRPIYYi7QCCisB8G5xvBrhY"
													/>
												</div>
												<div>
													<p className="font-bold text-sm">
														UI/UX Design
														Fundamentals
													</p>
													<p className="text-xs text-slate-500 mt-0.5">
														Draft saved 1 hour ago
													</p>
												</div>
											</div>
										</td>
										<td className="px-6 py-4">
											<div className="flex items-center gap-2">
												<div className="size-6 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
													<img
														className="w-full h-full object-cover"
														data-alt="Portrait of instructor Leo Vance"
														src="https://lh3.googleusercontent.com/aida-public/AB6AXuBY9MLs9Bv0VJNt-vhFvZr8hE3SRKKwRj5cOdwN-BeZWPds8YwddSibMB6R4IHmeI-AcrNbXySIlGrZs3zPp2ahhYt5p3QR5jpQft636lf34gUio0OxLyb4e63yaEPm9qugWUxJBrif9FQRVbANlAO_7ta0_jJtrmrLzA2i6UJAxc2qzVDpyIpUHDm5n_iJdUCVzIupz6lhU-sEJWMyP5lOzcbrsEmmQXbPUstcP8Nzks23yDRltdI-yMAEMFADs0MSMruXd6T1ugsF"
													/>
												</div>
												<span className="text-sm font-medium">
													Leo Vance
												</span>
											</div>
										</td>
										<td className="px-6 py-4">
											<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
												Draft
											</span>
										</td>
										<td className="px-6 py-4 text-sm font-medium">
											0
										</td>
										<td className="px-6 py-4 text-right">
											<div className="flex items-center justify-end gap-2">
												<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
													<span className="material-symbols-outlined text-xl">
														edit
													</span>
												</button>
												<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
													<span className="material-symbols-outlined text-xl">
														more_vert
													</span>
												</button>
											</div>
										</td>
									</tr>
									<tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
										<td className="px-6 py-4">
											<div className="flex items-center gap-4">
												<div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
													<img
														className="w-full h-full object-cover opacity-80"
														data-alt="People collaborating in a workplace for leadership course"
														src="https://lh3.googleusercontent.com/aida-public/AB6AXuBgWpdNcFsYWGIuag90ZmxeR38wlG5h5RgNjLxa7Y8kvpMc3ocI8MRSjmIR9wvzrNqxPpqlykAVgz50GQFZslPXSjVpMGSIA11dDLokd_xBVh3n3jDCD9qDgl7taRRIr7wuEa1isEM9qtda7Dcvk3GebGaQaoWIIN9jYJMHFchqfin_DxELhszdpYIVGbWcgQvSkpFY-NCPMPoPJwgldxQpKMlWr3PVXlPFoZau9zkiQaJZjl0v2hTv_4fWVonUKHN5dUV1bDvGpscQ"
													/>
												</div>
												<div>
													<p className="font-bold text-sm">
														Product Leadership
													</p>
													<p className="text-xs text-slate-500 mt-0.5">
														Updated 1 week ago
													</p>
												</div>
											</div>
										</td>
										<td className="px-6 py-4">
											<div className="flex items-center gap-2">
												<div className="size-6 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
													<img
														className="w-full h-full object-cover"
														data-alt="Portrait of instructor Maya Ray"
														src="https://lh3.googleusercontent.com/aida-public/AB6AXuCG5IpUPlQVVPqoEmzW0DQMm9cPEmkhkEY7RL2k_YbTWD-An4U3d6IspcjDwCiZzqDFVebOzEohzkPl28oIrAJp2ziblWB1T7mqYZoZ0CdY8Y8aKIBR8FfKY8HkmYCdknuQrIgWB-jhP32S2bFfitPh8CjqQ_27O9_bvAvNaDEuDarfDGf6YIneUHIrGM_JmadjgEUMZg2UO54YXBo9gTYpmzInXvgOfJQmENcn4d-xlLWwwmQDcOP2cvraPGZsHzu99EgzbA_kbXaA"
													/>
												</div>
												<span className="text-sm font-medium">
													Maya Ray
												</span>
											</div>
										</td>
										<td className="px-6 py-4">
											<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400">
												Published
											</span>
										</td>
										<td className="px-6 py-4 text-sm font-medium">
											3,412
										</td>
										<td className="px-6 py-4 text-right">
											<div className="flex items-center justify-end gap-2">
												<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
													<span className="material-symbols-outlined text-xl">
														edit
													</span>
												</button>
												<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
													<span className="material-symbols-outlined text-xl">
														more_vert
													</span>
												</button>
											</div>
										</td>
									</tr>
								</tbody>
							</table>
							<div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
								<p className="text-xs font-medium text-slate-500">
									Showing 1-4 of 128 courses
								</p>
								<div className="flex gap-2">
									<button className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
										Previous
									</button>
									<button className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
										Next
									</button>
								</div>
							</div>
						</div>
					</div>
				</main>
			</div>
		</div>
	);
};

export default InstructorDashboard;

import React from "react";
import { Header } from "@/shared/components/layouts/eduflow/Header";

export const Settings: React.FC = () => {
	return (
		<div className="flex-1 ml-64 bg-background-light dark:bg-background-dark min-h-screen">
			<Header
				title="Account Settings"
				subtitle="Manage your profile, security, and billing preferences"
				showSearch={false}
			/>

			<div className="p-8 max-w-5xl mx-auto">
				<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
					{/* Tabs */}
					<div className="flex border-b border-slate-200 dark:border-slate-800 px-6 overflow-x-auto">
						{[
							"person",
							"security",
							"notifications",
							"payments",
						].map((icon, i) => (
							<button
								key={i}
								className={`flex items-center gap-2 px-6 py-5 text-sm font-bold border-b-2 transition-all ${
									i === 0
										? "border-primary text-primary"
										: "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
								}`}
							>
								<span className="material-icons-round text-xl">
									{icon}
								</span>
								{icon.charAt(0).toUpperCase() +
									icon
										.slice(1)
										.replace(
											"payments",
											"Billing & Payouts",
										)}
							</button>
						))}
					</div>

					<div className="p-8 space-y-10">
						{/* Profile Section */}
						<div>
							<h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
								Personal Information
							</h2>
							<p className="text-sm text-slate-500 dark:text-slate-400 mb-8 font-medium">
								Update your personal details and professional
								bio.
							</p>

							<div className="flex items-center gap-8 mb-8">
								<div className="relative group cursor-pointer">
									<div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-slate-100 dark:border-slate-800 shadow-sm">
										<img
											src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJ4QpDpGbRBJlwm5pMKwzsFWr-O-qlXpBUfkxCcIMeoYyTMG7OrTJ8_cFCcWasNhDGHTQJJqsLNKXVxkg693KwlAl_-R8l8gSmNRchQ95c4ZZ9en2uAjobAeMWlemgNJLxYVIgRYS7R20syxWt6yUoJQJyHG-78LdK7wSW6mBtVsY0hIWDq8qBlFivjaYfQnqOWpDBV_1pBJTrWUZVgAcg69hNL87PNy29-mEQkYT01uPFdmV4J051HIZivN0ZoPcuZIu8cU4NnpkW"
											alt="Profile"
											className="w-full h-full object-cover"
										/>
									</div>
									<button className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-lg hover:bg-primary/90 transition-all hover:scale-110">
										<span className="material-icons-round text-sm">
											edit
										</span>
									</button>
								</div>
								<div>
									<h3 className="font-bold text-slate-900 dark:text-white">
										Profile Photo
									</h3>
									<p className="text-xs text-slate-500 mt-1 font-medium">
										Recommended size: 400x400px. JPG or PNG.
									</p>
									<div className="flex gap-3 mt-4">
										<button className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
											Change Photo
										</button>
										<button className="px-4 py-2 text-red-500 text-xs font-bold rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
											Remove
										</button>
									</div>
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div className="space-y-2">
									<label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
										Full Name
									</label>
									<input
										type="text"
										defaultValue="Dr. Sarah Mitchell"
										className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm font-medium"
									/>
								</div>
								<div className="space-y-2">
									<label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
										Email Address
									</label>
									<input
										type="email"
										defaultValue="sarah.mitchell@eduflow.com"
										className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm font-medium"
									/>
								</div>
								<div className="space-y-2 md:col-span-2">
									<label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
										Professional Bio
									</label>
									<textarea
										rows={4}
										className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm font-medium resize-none"
										defaultValue="Senior Software Architect with over 12 years of experience in Full-stack development. Specialist in React, Node.js, and Cloud Architecture. Passionate about mentoring the next generation of developers."
									></textarea>
									<p className="text-xs text-slate-400 mt-1 font-medium text-right">
										0/500 characters
									</p>
								</div>
							</div>
						</div>

						{/* Security Section */}
						<div className="pt-8 border-t border-slate-200 dark:border-slate-800">
							<h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
								Security & Access
							</h2>
							<p className="text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium">
								Manage your password and two-factor
								authentication.
							</p>

							<div className="space-y-4">
								<div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
									<div className="flex items-center gap-4">
										<div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
											<span className="material-icons-round">
												password
											</span>
										</div>
										<div>
											<p className="font-bold text-slate-900 dark:text-white text-sm">
												Change Password
											</p>
											<p className="text-xs text-slate-500 font-medium">
												Last changed 3 months ago
											</p>
										</div>
									</div>
									<button className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-sm font-bold rounded-xl hover:bg-white dark:hover:bg-slate-800 transition-all text-slate-600 dark:text-slate-300 shadow-sm">
										Update
									</button>
								</div>

								<div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
									<div className="flex items-center gap-4">
										<div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl">
											<span className="material-icons-round">
												phonelink_lock
											</span>
										</div>
										<div>
											<p className="font-bold text-slate-900 dark:text-white text-sm">
												Two-Factor Authentication
											</p>
											<p className="text-xs text-slate-500 font-medium">
												Add an extra layer of security
												to your account
											</p>
										</div>
									</div>
									<div className="relative inline-flex items-center cursor-pointer">
										<input
											type="checkbox"
											value=""
											className="sr-only peer"
											defaultChecked
										/>
										<div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
									</div>
								</div>
							</div>
						</div>

						{/* Billing Section */}
						<div className="pt-8 border-t border-slate-200 dark:border-slate-800">
							<h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
								Billing & Payouts
							</h2>
							<p className="text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium">
								Linked bank accounts and payout preferences.
							</p>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div className="p-6 border border-slate-200 dark:border-slate-700 rounded-2xl relative bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900">
									<div className="flex items-center justify-between mb-6">
										<div className="w-12 h-8 bg-slate-900 rounded flex items-center justify-center shadow-lg">
											<span className="text-[8px] font-bold text-white italic tracking-tighter">
												VISA
											</span>
										</div>
										<span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 text-[10px] font-bold rounded uppercase tracking-wider">
											Active
										</span>
									</div>
									<p className="text-sm font-bold text-slate-900 dark:text-white">
										Chase Bank Business
									</p>
									<p className="text-xs text-slate-500 mt-1 font-medium tracking-widest">
										•••• •••• •••• 8291
									</p>
									<button className="mt-6 text-xs font-bold text-primary hover:text-primary/80 transition-all flex items-center gap-1">
										Edit Details{" "}
										<span className="material-icons-round text-sm">
											chevron_right
										</span>
									</button>
								</div>
								<div className="p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl flex flex-col items-center justify-center text-center group hover:border-primary hover:bg-primary/5 transition-all cursor-pointer">
									<div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full mb-3 group-hover:scale-110 transition-transform">
										<span className="material-icons-round text-slate-400 group-hover:text-primary transition-colors">
											add_card
										</span>
									</div>
									<p className="text-sm font-bold text-slate-900 dark:text-white">
										Add New Account
									</p>
									<p className="text-xs text-slate-500 mt-1 font-medium">
										Link another bank account
									</p>
								</div>
							</div>

							<div className="mt-8">
								<h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">
									Payout History
								</h3>
								<div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
									<table className="w-full text-left">
										<thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
											<tr>
												<th className="px-6 py-3 font-bold">
													Date
												</th>
												<th className="px-6 py-3 font-bold">
													Amount
												</th>
												<th className="px-6 py-3 font-bold">
													Status
												</th>
												<th className="px-6 py-3 font-bold text-right">
													Invoice
												</th>
											</tr>
										</thead>
										<tbody className="divide-y divide-slate-200 dark:divide-slate-700">
											<tr>
												<td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">
													Oct 01, 2023
												</td>
												<td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">
													$12,450.00
												</td>
												<td className="px-6 py-4 text-xs">
													<span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 rounded-md font-bold uppercase tracking-wider">
														Completed
													</span>
												</td>
												<td className="px-6 py-4 text-right">
													<button className="text-slate-400 hover:text-primary transition-colors">
														<span className="material-icons-round">
															download
														</span>
													</button>
												</td>
											</tr>
											<tr>
												<td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">
													Sep 01, 2023
												</td>
												<td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">
													$9,820.00
												</td>
												<td className="px-6 py-4 text-xs">
													<span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 rounded-md font-bold uppercase tracking-wider">
														Completed
													</span>
												</td>
												<td className="px-6 py-4 text-right">
													<button className="text-slate-400 hover:text-primary transition-colors">
														<span className="material-icons-round">
															download
														</span>
													</button>
												</td>
											</tr>
										</tbody>
									</table>
								</div>
							</div>
						</div>

						{/* Footer */}
						<div className="pt-8 flex items-center justify-end gap-4 border-t border-slate-200 dark:border-slate-800">
							<button className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
								Discard Changes
							</button>
							<button className="px-8 py-2.5 bg-primary text-white text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">
								Save All Settings
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "@/features/admin/components/AdminHeader";
import AdminSidebar from "@/features/admin/components/AdminSidebar";

const AdminPage = () => {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

	// Close mobile sidebar on window resize to desktop
	useEffect(() => {
		const handleResize = () => {
			if (window.innerWidth >= 1024) {
				setIsSidebarOpen(false);
			}
		};
		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
			{/* Admin Sidebar */}
			<AdminSidebar
				isOpen={isSidebarOpen}
				isCollapsed={isSidebarCollapsed}
				onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
				onCloseMobile={() => setIsSidebarOpen(false)}
			/>

			<div className="flex-1 flex flex-col min-w-0">
				{/* Shared Admin Header */}
				<AdminHeader
					onToggleMobileSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
				/>

				{/* Main Content Area */}
				<main className="flex-1 overflow-auto p-4 md:p-6">
					<Outlet />
				</main>
			</div>
		</div>
	);
};

export default AdminPage;

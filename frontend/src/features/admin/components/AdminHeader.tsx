import { Menu } from "lucide-react";
import HeaderNotification from "@/shared/components/layouts/HeaderNotification";

interface AdminHeaderProps {
	onToggleMobileSidebar: () => void;
}

const AdminHeader = ({ onToggleMobileSidebar }: AdminHeaderProps) => {
	return (
		<header className="sticky top-0 z-40 w-full h-14 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 transition-all">
			{/* Left: Sidebar Toggle & Brand */}
			<div className="flex items-center gap-3">
				<button
					onClick={onToggleMobileSidebar}
					className="p-1.5 lg:hidden text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
					aria-label="Toggle Sidebar"
				>
					<Menu size={20} />
				</button>
				<h1 className="text-[16px] font-semibold text-slate-700 dark:text-slate-200 tracking-tight">
					EduFlow
				</h1>
			</div>

			{/* Right: Notifications */}
			<div className="flex items-center">
				<HeaderNotification />
			</div>
		</header>
	);
};

export default AdminHeader;

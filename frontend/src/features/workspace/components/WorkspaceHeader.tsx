import { useAuthStore } from "@/stores/useAuthStore";
import React from "react";
import UserDropdown from "@/features/auth/components/UserDropdown";
import { Button } from "@/shared/components/ui/button";
import { Bell } from "lucide-react";

interface WorkspaceHeaderProps {
	title: string;
}

const WorkspaceHeader = ({ title }: WorkspaceHeaderProps) => {
	const user = useAuthStore((state) => state.user);
	return (
		<header className="sticky top-0 z-10 flex h-14 w-full items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
			{/* Bên trái: Title */}
			<div className="flex items-center gap-4">
				{/* Nếu bạn dùng SidebarTrigger di động, nó thường nằm ở đây */}
				<h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground md:text-base">
					{title}
				</h2>
			</div>

			{/* Bên phải: User Dropdown */}
			<div className="flex items-center gap-2">
				{/* Có thể thêm icon Thông báo hoặc Search ở đây nếu cần */}
				<div className="flex items-center0 gap-3 pl-2 pr-4">
					<Button
						variant="ghost"
						size="icon"
						className="w-10 h-10 flex items-center justify-center" // Ép kích thước Button to hơn
					>
						<Bell className="size-5" /> {/* Icon bên trong */}
					</Button>
					<UserDropdown user={user!} />
				</div>
			</div>
		</header>
	);
};

export default WorkspaceHeader;

import * as React from "react";
import {
	GraduationCap,
	ClipboardList,
	BarChart3,
	History,
	FolderOpen,
	Eye,
	Command,
	PanelLeftClose,
	PanelTopClose,
	BusFrontIcon,
} from "lucide-react";

import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarProvider,
	// SidebarTrigger, // <-- Bỏ cái này nếu không dùng bản mặc định
	useSidebar,
} from "@/shared/components/ui/sidebar";
import { NavLink } from "react-router-dom";

const AppSidebar = () => {
	// 1. Lấy thêm hàm toggleSidebar từ hook
	const { state, toggleSidebar } = useSidebar();
	const isExpanded = state === "expanded";

	return (
		<Sidebar collapsible="icon">
			{/* ===== HEADER ===== */}
			<SidebarHeader className="h-14 border-b px-2">
				<div className="flex h-full w-full items-center justify-between">
					{/* 2. Bỏ SidebarTrigger, dùng button trực tiếp với onClick={toggleSidebar} */}
					<button
						onClick={toggleSidebar}
						type="button"
						aria-label="Toggle sidebar"
						className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-muted overflow-hidden"
					>
						<img src="/sun.png" alt="EzStudy Logo" className="size-6 object-contain" />
					</button>

					{isExpanded && (
						<button
							onClick={toggleSidebar}
							type="button"
							aria-label="Đóng sidebar"
							className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-muted"
						>
							<PanelLeftClose className="h-5 w-5" />
						</button>
					)}
				</div>
			</SidebarHeader>

			{/* ===== CONTENT (Giữ nguyên phần dưới) ===== */}
			<SidebarContent>
				{/* COURSES */}
				<SidebarGroup>
					<SidebarGroupLabel>Courses</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton tooltip="Khóa học của tôi">
									<GraduationCap />
									<NavLink to="/workspace/courses">
										<span>Khóa học của tôi</span>
									</NavLink>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				{/* ĐỀ THI */}
				<SidebarGroup>
					<SidebarGroupLabel>Đề thi</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton tooltip="Đề thi của tôi">
									<ClipboardList />
									<NavLink to="/workspace/exams">
										<span>Đề thi của tôi</span>
									</NavLink>
								</SidebarMenuButton>
							</SidebarMenuItem>

							<SidebarMenuItem>
								<SidebarMenuButton tooltip="Thống kê">
									<BarChart3 />
									<NavLink to="/workspace/statistics">
										<span>Thống kê</span>
									</NavLink>
								</SidebarMenuButton>
							</SidebarMenuItem>

							<SidebarMenuItem>
								<SidebarMenuButton tooltip="Lịch sử truy cập">
									<History />
									<NavLink to="/workspace/history">
										<span>Lịch sử truy cập</span>
									</NavLink>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				{/* TÀI LIỆU */}
				<SidebarGroup>
					<SidebarGroupLabel>Tài liệu</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton tooltip="Tài liệu của tôi">
									<FolderOpen />
									<NavLink to="/workspace/documents">
										<span>Tài liệu của tôi</span>
									</NavLink>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				{/* RIÊNG TƯ */}
				<SidebarGroup>
					<SidebarGroupLabel>Tệp riêng tư</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton tooltip="Xem tệp riêng tư">
									<Eye />
									<NavLink to="/workspace/private-files">
										<span>Xem tệp riêng tư</span>
									</NavLink>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	);
};

export default AppSidebar;

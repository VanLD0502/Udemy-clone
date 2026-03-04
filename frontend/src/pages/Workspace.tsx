import WorkspaceExam from "@/components/Workspace/Exam/WorkspaceExam";
import WorkspaceCourses from "@/components/Workspace/WorkspaceCourses";
import WorkspaceHeader from "@/components/Workspace/WorkspaceHeader";
import WorkspaceLayout from "@/components/Workspace/WorkspaceLayout";
import WorkspaceSideBar from "@/components/Workspace/WorkspaceSideBar";
import React from "react";
import { Outlet, useMatches } from "react-router";

const Workspace = () => {
	const matches = useMatches();

	const currentRoute = matches
		.slice()
		.reverse()
		.find((m) => (m.handle as { title?: string })?.title ?? "");

	const title = (currentRoute?.handle as { title?: string })?.title ?? "";

	return (
		// 1. h-screen để cố định chiều cao bằng màn hình, chặn cuộn toàn trang web
		// 2. overflow-hidden để đảm bảo không có thanh cuộn lạ xuất hiện ở cấp cha
		<div className="flex h-screen w-full overflow-hidden bg-background">
			{/* Sidebar thường đã có width cố định bên trong nó */}
			<div>
				<WorkspaceLayout />
			</div>
			{/* Main Area */}
			{/* 3. flex-1 để chiếm hết phần còn lại của chiều rộng */}
			{/* 4. min-w-0 là "mẹo" quan trọng trong Flexbox để tránh nội dung con làm vỡ layout */}
			<div className="flex flex-1 flex-col min-w-0">
				{/* Header */}
				<WorkspaceHeader title={title} />

				{/* Content Area */}
				{/* 5. overflow-y-auto để chỉ cuộn nội dung ở đây, Header và Sidebar đứng yên */}
				<main className="flex-1 overflow-y-auto px-4">
					<div className="mx-auto">
						{/* <WorkspaceQuiz /> */}
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
};

export default Workspace;

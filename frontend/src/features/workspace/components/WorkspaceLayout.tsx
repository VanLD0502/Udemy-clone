import { SidebarProvider } from "@/shared/components/ui/sidebar";
import WorkspaceSideBar from "./WorkspaceSideBar";

const WorkspaceLayout = () => {
	return (
		<SidebarProvider>
			{/* Component con bây giờ đã có thể dùng useSidebar() */}
			<WorkspaceSideBar />
		</SidebarProvider>
	);
};
export default WorkspaceLayout;

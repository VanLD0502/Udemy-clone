import { SidebarProvider } from "@/shared/components/ui/sidebar";

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html>
			<body>
				<SidebarProvider>{children}</SidebarProvider>
			</body>
		</html>
	);
}

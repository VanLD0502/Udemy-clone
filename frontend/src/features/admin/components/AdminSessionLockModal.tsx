import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Lock, UserCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { adminService } from "@/services/adminService";

interface AdminSessionLockModalProps {
	isOpen: boolean;
	courseId: number;
	reviewingAdminName?: string;
	reviewingAdminProfileUrl?: string;
}

export const AdminSessionLockModal = ({
	isOpen,
	courseId,
	reviewingAdminName,
	reviewingAdminProfileUrl,
}: AdminSessionLockModalProps) => {
	const navigate = useNavigate();
	const [isRequesting, setIsRequesting] = useState(false);
	const [status, setStatus] = useState<"idle" | "waiting">("idle");
	const [message, setMessage] = useState("");

	const handleRequestTakeover = async () => {
		if (!message.trim()) {
			toast.error("Vui lòng nhập message trước khi xin ủy quyền.");
			return;
		}
		setIsRequesting(true);
		setStatus("waiting");

		adminService
			.requestReviewAuthorization(courseId, message)
			.then(() => {
				toast.info(
					"Yêu cầu ủy quyền đã được gửi! Đang chờ Admin khác phản hồi...",
				);
			})
			.catch((error) => {
				console.error(error);
				toast.error("Gửi yêu cầu thất bại.");
				setStatus("idle");
			})
			.finally(() => {
				setIsRequesting(false);
			});
	};

	const handleCancel = () => {
		window.close();
		setTimeout(() => {
			navigate("/admin/course-approvals");
		}, 150);
	};

	if (!isOpen) return null;

	return (
		<Dialog open={isOpen} onOpenChange={() => {}}>
			<DialogContent className="max-w-md" showCloseButton={false}>
				<DialogHeader>
					<div className="mx-auto w-fit bg-amber-100 dark:bg-amber-900/30 p-3 rounded-full mb-4">
						<Lock className="h-6 w-6 text-amber-600 dark:text-amber-500" />
					</div>
					<DialogTitle className="text-center text-xl">
						Khóa học đang được kiểm duyệt
					</DialogTitle>
					<DialogDescription className="text-center mt-2">
						Khóa học này hiện đang review bởi{" "}
						<a
							href={reviewingAdminProfileUrl || "#"}
							target="_blank"
							rel="noreferrer"
							className="underline text-primary"
						>
							{reviewingAdminName || "admin khác"}
						</a>
						.
					</DialogDescription>
				</DialogHeader>

				<div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 my-2 flex items-center gap-4">
					<UserCircle2 className="h-10 w-10 text-slate-400" />
					<div>
						<p className="font-semibold text-slate-700 dark:text-slate-300">
							{reviewingAdminName || "Admin"}
						</p>
						<p className="text-sm text-slate-500">
							Đang giữ phiên review khóa học này.
						</p>
					</div>
				</div>

				<textarea
					value={message}
					onChange={(e) => setMessage(e.target.value)}
					placeholder="Nhập message xin ủy quyền..."
					className="w-full min-h-24 rounded-md border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
				/>

				<DialogFooter className="flex-col sm:flex-col gap-2 mt-4 space-x-0 sm:space-x-0">
					<Button
						className="w-full"
						onClick={handleRequestTakeover}
						disabled={isRequesting || status === "waiting"}
					>
						{isRequesting ? (
							<Loader2 className="mr-2 h-4 w-4 animate-spin" />
						) : (
							<Send className="mr-2 h-4 w-4" />
						)}
						Xin ủy quyền
					</Button>
					<Button
						variant="ghost"
						className="w-full"
						onClick={handleCancel}
						disabled={status === "waiting"}
					>
						Cancel
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

import React from "react";
import { LogOut, Save, Loader2 } from "lucide-react";

interface CourseDraftHeaderProps {
	title: string;
	description: string;
	onExit?: () => void;
	onSave?: () => void;
	isSaving?: boolean;
	isDirty?: boolean; // Thêm prop này để biết form có thay đổi không
	needSaveButton?: boolean; // Thêm prop để điều khiển hiển thị nút Save
}

const CourseDraftHeader: React.FC<CourseDraftHeaderProps> = ({
	title,
	description,
	onExit,
	onSave,
	isSaving,
	isDirty,
	needSaveButton = true,
}) => {
	// Trạng thái có thể tương tác được (không đang lưu và có thay đổi)
	const canSave = isDirty && !isSaving;

	return (
		<div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
			<div className="flex flex-col gap-2">
				<h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
					{title}
				</h1>
				<p className="text-slate-500 dark:text-slate-400 font-medium">
					{description}
				</p>
			</div>

			<div className="flex items-center gap-3">
				{/* <button
					type="button"
					onClick={onExit}
					className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-red-500 transition-colors font-bold text-sm uppercase tracking-wider"
				>
					<LogOut size={18} />
					<span>Thoát</span>
				</button> */}
				{!needSaveButton && (
					<button
						type="button"
						onClick={onSave}
						disabled={!canSave} // Disable khi không có thay đổi hoặc đang lưu
						className={`
                        flex items-center gap-2 px-6 py-2.5 rounded-2xl font-bold transition-all duration-300
                        ${
							canSave
								? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 hover:bg-indigo-700 hover:-translate-y-0.5"
								: "bg-slate-100 dark:bg-slate-800/50 text-slate-400 cursor-not-allowed"
						}
                    `}
					>
						{isSaving ? (
							<Loader2 size={18} className="animate-spin" />
						) : (
							<Save
								size={18}
								className={isDirty ? "animate-pulse" : ""}
							/>
						)}
						<span>{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</span>
					</button>
				)}
			</div>
		</div>
	);
};

export default CourseDraftHeader;

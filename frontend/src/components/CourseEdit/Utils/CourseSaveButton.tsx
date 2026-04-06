import React from "react";
import { Save, Loader2 } from "lucide-react";

interface SaveButtonProps {
	onSave?: () => void;
	isSaving?: boolean;
	isDirty?: boolean;
}

const CourseSaveButton: React.FC<SaveButtonProps> = ({
	onSave,
	isSaving,
	isDirty,
}) => {
	const canSave = isDirty && !isSaving;

	return (
		<button
			type="button"
			onClick={onSave}
			disabled={!canSave}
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
				<Save size={18} className={isDirty ? "animate-pulse" : ""} />
			)}
			<span>{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</span>
		</button>
	);
};

export default CourseSaveButton;

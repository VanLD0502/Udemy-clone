import React from "react";
import { Trash2 } from "lucide-react";
import { Textarea } from "@/shared/components/ui/textarea";

interface FeedbackNoteCardProps {
	id: string;
	tag: string;
	content: string;
	onUpdate: (content: string) => void;
	onRemove: () => void;
	disabled?: boolean;
}

export const FeedbackNoteCard: React.FC<FeedbackNoteCardProps> = ({
	id,
	tag,
	content,
	onUpdate,
	onRemove,
	disabled,
}) => {
	const [localContent, setLocalContent] = React.useState(content);

	// Sync local state if remote content changes (e.g. from handleTag or reset)
	React.useEffect(() => {
		setLocalContent(content);
	}, [content]);

	return (
		<div 
			id={`note-${id}`}
			className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow relative group"
		>
			<div className="flex items-center justify-between mb-2">
				<span className="text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded tracking-wide uppercase">
					{tag}
				</span>
				<button
					onClick={onRemove}
					disabled={disabled}
					className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all opacity-0 group-hover:opacity-100 disabled:hidden"
					title="Delete note"
				>
					<Trash2 size={16} />
				</button>
			</div>
			
			<Textarea
				className="min-h-[80px] text-sm bg-slate-50 dark:bg-slate-950/50 border-none focus-visible:ring-1 focus-visible:ring-primary/20 p-2 resize-none text-slate-700 dark:text-slate-300"
				placeholder="Add your comments here..."
				value={localContent}
				onChange={(e) => setLocalContent(e.target.value)}
				onBlur={() => onUpdate(localContent)}
				disabled={disabled}
			/>
		</div>
	);
};

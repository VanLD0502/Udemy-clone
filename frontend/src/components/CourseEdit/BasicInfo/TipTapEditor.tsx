import React, { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit"; // Lưu ý: Import không có ngoặc nhọn nếu dùng bản default
import { Bold, Italic, List } from "lucide-react";

const TiptapEditor = ({
	value,
	onChange,
}: {
	value: string;
	onChange: (val: string) => void;
}) => {
	const editor = useEditor({
		extensions: [StarterKit],
		content: value,
		onUpdate: ({ editor }) => {
			onChange(editor.getHTML());
		},
		editorProps: {
			attributes: {
				class: "prose prose-slate dark:prose-invert focus:outline-none w-full p-8 min-h-[350px] max-w-none text-slate-700 dark:text-slate-300",
			},
		},
	});

	// Đồng bộ value từ bên ngoài vào editor nếu có sự thay đổi
	useEffect(() => {
		if (editor && value !== editor.getHTML()) {
			// Chỉ set content nếu khác biệt thực sự để tránh mất focus/cursor
			editor.commands.setContent(value, false);
		}
	}, [value, editor]);

	if (!editor) return null;

	return (
		<div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden focus-within:ring-4 focus-within:ring-indigo-500/5 transition-all">
			<div className="flex items-center gap-1 px-4 py-2 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
				<Toolbar editor={editor} />
			</div>
			<EditorContent editor={editor} />
		</div>
	);
};

// Tách Toolbar ra component riêng để nó tự re-render theo transaction của editor
const Toolbar = ({ editor }: { editor: any }) => {
	// Force re-render component này mỗi khi editor có transaction (thay đổi selection, format, v.v.)
	const [, setUpdate] = React.useState(0);
	React.useEffect(() => {
		if (!editor) return;
		const handler = () => setUpdate((prev) => prev + 1);
		editor.on("transaction", handler);
		return () => {
			editor.off("transaction", handler);
		};
	}, [editor]);

	return (
		<>
			<EditorBtn
				isActive={editor.isActive("bold")}
				onClick={() => editor.chain().focus().toggleBold().run()}
				icon={<Bold size={16} />}
			/>
			<EditorBtn
				isActive={editor.isActive("italic")}
				onClick={() => editor.chain().focus().toggleItalic().run()}
				icon={<Italic size={16} />}
			/>
			<div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-2" />
			<EditorBtn
				isActive={editor.isActive("bulletList")}
				onClick={() => editor.chain().focus().toggleBulletList().run()}
				icon={<List size={16} />}
			/>
		</>
	);
};

const EditorBtn = ({
	icon,
	onClick,
	isActive,
}: {
	icon: React.ReactNode;
	onClick: () => void;
	isActive?: boolean;
}) => (
	<button
		type="button"
		onMouseDown={(e) => {
			e.preventDefault(); // Ngăn chặn nút bấm chiếm mất focus của Editor
			onClick();
		}}
		className={`p-2.5 rounded-xl transition-all ${
			isActive
				? "bg-indigo-100 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400 shadow-sm"
				: "text-slate-400 hover:text-indigo-500"
		}`}
	>
		{icon}
	</button>
);

export default TiptapEditor;

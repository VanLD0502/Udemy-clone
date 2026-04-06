import React, { useMemo, useRef, useState } from "react";
import { X, UploadCloud, Library } from "lucide-react";
import LibraryAssets from "./LibraryAssets";

type LibraryAssetItem = {
	id: string;
	title: string;
	assetType?: string;
	status?: string;
	createdAt?: string;
};

export default function SelectLectureVideo({
	onClose,
	onUploadFile,
	onSelectAsset,
}: {
	onClose: () => void;
	onUploadFile: (file: File) => void | Promise<void>;
	onSelectAsset: (asset: LibraryAssetItem) => void | Promise<void>;
}) {
	const [tab, setTab] = useState<"upload" | "library">("upload");
	const fileRef = useRef<HTMLInputElement>(null);

	const tabs = useMemo(
		() => [
			{
				key: "upload" as const,
				label: "Add video",
				icon: <UploadCloud className="w-4 h-4" />,
			},
			{
				key: "library" as const,
				label: "Add from library",
				icon: <Library className="w-4 h-4" />,
			},
		],
		[],
	);

	return (
		<div className="border border-slate-200 rounded-2xl bg-white shadow-sm overflow-hidden animate-in fade-in zoom-in-95">
			<div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
				<div>
					<h3 className="text-sm font-extrabold text-slate-800">
						Select video
					</h3>
					<p className="text-xs text-slate-500 mt-0.5">
						Upload a new file or select an existing asset from
						library.
					</p>
				</div>

				<button
					onClick={onClose}
					className="p-2 rounded-lg hover:bg-slate-50 text-slate-500"
					aria-label="Close"
				>
					<X className="w-4 h-4" />
				</button>
			</div>

			<div className="px-5 pt-4">
				<div className="inline-flex rounded-xl bg-slate-50 p-1 border border-slate-100">
					{tabs.map((t) => (
						<button
							key={t.key}
							onClick={() => setTab(t.key)}
							className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
								tab === t.key
									? "bg-white shadow-sm border border-slate-200 text-slate-800"
									: "text-slate-500"
							}`}
						>
							{t.icon}
							{t.label}
						</button>
					))}
				</div>
			</div>

			<div className="p-5">
				{tab === "upload" && (
					<div className="border border-slate-200 rounded-2xl p-6 bg-slate-50/40">
						<input
							ref={fileRef}
							type="file"
							accept="video/*"
							className="hidden"
							onChange={(e) => {
								const f = e.target.files?.[0];
								if (f) onUploadFile(f);
								if (e.target) e.target.value = "";
							}}
						/>

						<div className="flex items-start justify-between gap-4">
							<div>
								<h4 className="text-sm font-extrabold text-slate-800">
									Upload new video
								</h4>
								<p className="text-xs text-slate-500 mt-1">
									Choose a file from your computer to upload.
								</p>
							</div>

							<button
								onClick={() => fileRef.current?.click()}
								className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold hover:bg-blue-700 active:scale-95 transition-all"
							>
								Select file
							</button>
						</div>
					</div>
				)}

				{tab === "library" && (
					<LibraryAssets
						assetType="Video"
						onSelect={(item) => onSelectAsset(item)}
						onRemove={(item) => {
							// TODO: gọi API remove asset theo BE của bạn
							console.log("remove asset", item.id);
						}}
					/>
				)}
			</div>
		</div>
	);
}

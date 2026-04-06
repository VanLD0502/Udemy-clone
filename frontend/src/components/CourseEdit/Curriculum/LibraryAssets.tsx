import React, { useEffect, useState } from "react";
import {
	CheckCircle2,
	AlertCircle,
	Trash2,
	MousePointerClick,
} from "lucide-react";
import api from "@/lib/axios";

type AssetStatus = "Processing" | "Success" | "Failed";

export type LibraryAssetItem = {
	id: string;
	title: string;
	assetType: string;
	status: AssetStatus;
	createdAt: string;
	errorReason?: string;
};

export default function LibraryAssets({
	assetType = "Video",
	onSelect,
	onRemove,
}: {
	assetType?: string;
	onSelect: (item: LibraryAssetItem) => void | Promise<void>;
	onRemove: (item: LibraryAssetItem) => void | Promise<void>;
}) {
	const [items, setItems] = useState<LibraryAssetItem[]>([]);
	const [loading, setLoading] = useState(false);

	const [page, setPage] = useState(1);
	const pageSize = 8;

	const fetchPage = async (p: number) => {
		setLoading(true);
		try {
			// NOTE: đổi endpoint này theo BE của bạn
			const res = await api.get("/assets", {
				params: { type: assetType, page: p, limit: pageSize },
			});

			const data = (res.data?.data ||
				res.data ||
				[]) as LibraryAssetItem[];
			setItems(data);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchPage(page);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [page, assetType]);

	const canPrev = page > 1;

	return (
		<div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
			<div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/40">
				<div>
					<h4 className="text-sm font-extrabold text-slate-800">
						Library
					</h4>
					<p className="text-xs text-slate-500 mt-0.5">
						Select an existing {assetType.toLowerCase()} asset.
					</p>
				</div>

				<div className="flex items-center gap-2">
					<button
						disabled={!canPrev || loading}
						onClick={() => setPage((p) => Math.max(1, p - 1))}
						className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 bg-white disabled:opacity-50"
					>
						Prev
					</button>

					<div className="text-xs font-bold text-slate-500">
						Page {page}
					</div>

					<button
						disabled={loading}
						onClick={() => setPage((p) => p + 1)}
						className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 bg-white disabled:opacity-50"
					>
						Next
					</button>
				</div>
			</div>

			<div className="p-0 overflow-auto">
				<table className="w-full text-left border-collapse">
					<thead>
						<tr className="border-b border-slate-100 bg-slate-50/50">
							<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
								Filename
							</th>
							<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
								Type
							</th>
							<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
								Status
							</th>
							<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
								Date
							</th>
							<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
								Action
							</th>
						</tr>
					</thead>

					<tbody>
						{loading && (
							<tr className="border-b border-slate-50">
								<td
									colSpan={5}
									className="p-4 text-sm text-slate-500"
								>
									Loading...
								</td>
							</tr>
						)}

						{!loading && items.length === 0 && (
							<tr className="border-b border-slate-50">
								<td
									colSpan={5}
									className="p-4 text-sm text-slate-500"
								>
									No assets found.
								</td>
							</tr>
						)}

						{!loading &&
							items.map((file) => (
								<React.Fragment key={file.id}>
									<tr className="border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors">
										<td className="p-4 text-sm text-slate-700 font-medium truncate max-w-[200px]">
											{file.title}
										</td>
										<td className="p-4 text-sm text-slate-500">
											{file.assetType}
										</td>
										<td className="p-4 text-sm">
											{file.status === "Processing" && (
												<div className="flex items-center gap-2 text-slate-500 font-semibold italic animate-pulse">
													<span>Processing</span>
												</div>
											)}
											{file.status === "Success" && (
												<div className="flex items-center gap-2 text-emerald-600 font-semibold">
													<CheckCircle2 className="w-4 h-4 shrink-0" />
													<span>Success</span>
												</div>
											)}
											{file.status === "Failed" && (
												<div className="flex items-center gap-2 text-red-500 font-semibold">
													<AlertCircle className="w-4 h-4 shrink-0" />
													<span>Failed</span>
												</div>
											)}
										</td>
										<td className="p-4 text-sm text-slate-400 font-medium">
											{file.createdAt}
										</td>
										<td className="p-4">
											<div className="flex items-center justify-end gap-2">
												<button
													onClick={() =>
														onSelect(file)
													}
													disabled={
														file.status !==
														"Success"
													}
													className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-xs transition-all active:scale-95 border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 disabled:opacity-50"
													title={
														file.status !==
														"Success"
															? "Only selectable when Success"
															: "Select"
													}
												>
													<MousePointerClick className="w-3 h-3" />
													Select
												</button>

												<button
													onClick={() =>
														onRemove(file)
													}
													className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-xs transition-all active:scale-95 border border-red-200 bg-white text-red-600 hover:bg-red-50"
													title="Remove"
												>
													<Trash2 className="w-3 h-3" />
													Remove
												</button>
											</div>
										</td>
									</tr>

									{file.status === "Failed" &&
										file.errorReason && (
											<tr className="bg-red-50/40 border-b border-red-100">
												<td colSpan={5} className="p-4">
													<div className="flex items-start gap-3 bg-white/60 p-3 rounded-lg border border-red-100/50 shadow-inner">
														<div className="bg-red-100 p-1.5 rounded-md">
															<AlertCircle className="w-4 h-4 text-red-600" />
														</div>
														<div>
															<h4 className="text-xs font-bold text-red-900 uppercase tracking-tight">
																Chi tiết lỗi xử
																lý
															</h4>
															<p className="text-sm text-red-700 mt-1 leading-relaxed">
																{
																	file.errorReason
																}
															</p>
														</div>
													</div>
												</td>
											</tr>
										)}
								</React.Fragment>
							))}
					</tbody>
				</table>
			</div>
		</div>
	);
}

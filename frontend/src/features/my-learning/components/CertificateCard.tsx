import React from "react";
import { Download, FileCheck } from "lucide-react";

interface CertificateCardProps {
	certificate: {
		id: number;
		courseTitle: string;
		instructorName: string;
		thumbnailUrl: string;
		issuedAt: string;
		pdfUrl: string;
	};
}

const CertificateCard = ({ certificate }: CertificateCardProps) => {
	return (
		<div className="group bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full w-full">
			{/* Thumbnail */}
			<div className="relative aspect-video overflow-hidden">
				<img
					src={certificate.thumbnailUrl}
					alt={certificate.courseTitle}
					className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
				/>
				<div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
					<div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white">
						<FileCheck size={24} />
					</div>
				</div>
			</div>

			{/* Content */}
			<div className="p-4 flex flex-col flex-grow">
				{/* Title - Max 2 lines */}
				<h3 className="font-lexend font-bold text-slate-900 dark:text-white leading-tight mb-1 line-clamp-2 min-h-[2.5rem]">
					{certificate.courseTitle}
				</h3>

				{/* Instructor - 1 line */}
				<p className="text-sm text-slate-500 dark:text-slate-400 truncate mb-4">
					{certificate.instructorName}
				</p>

				{/* Footer Section */}
				<div className="mt-auto pt-3 border-t border-slate-50 dark:border-slate-700/50 flex items-center justify-between">
					<div className="flex flex-col">
						<span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-0.5">
							Issued on
						</span>
						<span className="text-sm font-medium text-slate-700 dark:text-slate-200">
							{certificate.issuedAt}
						</span>
					</div>

					<button
						className="p-2 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all transform active:scale-90"
						title="Download PDF"
						onClick={(e) => {
							e.stopPropagation();
							window.open(certificate.pdfUrl, "_blank");
						}}
					>
						<Download size={20} />
					</button>
				</div>
			</div>
		</div>
	);
};

export default CertificateCard;

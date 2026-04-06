import React from "react";
import ReactPlayer from "react-player";

interface CourseVideoProps {
	onClose: () => void; // Định nghĩa hàm đóng modal
	src: string;
}
const CourseVideoModal: React.FC<CourseVideoProps> = ({ onClose, src }) => {
	return (
		/* Click vào lớp nền đen cũng sẽ đóng video */
		<div
			className="fixed inset-0 z-1000 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
			onClick={onClose}
		>
			{/* Click vào khung video thì KHÔNG đóng (stopPropagation) */}
			<div
				className="relative w-full max-w-4xl aspect-video rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/20"
				onClick={(e) => e.stopPropagation()}
			>
				<ReactPlayer
					src="http://localhost:5011/api/hls/22/master.m3u8"
					controls={true}
					width="100%"
					height="100%"
					playing={true}
				/>

				{/* Nút đóng */}
				<button
					className="absolute top-4 right-4 text-white bg-black/50 hover:bg-black/80 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10"
					onClick={onClose}
				>
					<span className="material-symbols-outlined">close</span>
				</button>
			</div>
		</div>
	);
};

export default CourseVideoModal;

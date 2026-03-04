import React from "react";

interface DynamicAvatarProps {
	src?: string;
	alt?: string;
	size?: string;
	status?: "online" | "offline";
}

const DynamicAvatar: React.FC<DynamicAvatarProps> = ({
	src = "https://i.pravatar.cc/150?u=me",
	alt = "User Avatar",
	size = "h-11 w-11", // Tăng nhẹ kích thước để viền trông rõ hơn
	status,
}) => {
	return (
		<button
			type="button"
			className={`
        ${size} relative rounded-full p-[2px] 
        bg-gradient-to-tr from-pink-500 via-purple-400 to-blue-400
        transition-all duration-300 ease-out
        hover:scale-110 hover:rotate-3
        active:scale-95 active:rotate-0
        focus:outline-none focus:ring-4 focus:ring-pink-200
        group
      `}
		>
			<div className="h-full w-full rounded-full bg-white p-[2px]">
				<img
					src={src}
					alt={alt}
					className="h-full w-full rounded-full object-cover group-hover:brightness-90 transition-all"
				/>
			</div>

			{/* Hiệu ứng chấm xanh "Online" nếu bạn thích */}
			{status !== undefined && (
				<span
					className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white shadow-sm ${
						status === "online"
							? "bg-green-500"
							: status === "offline"
								? "bg-gray-400"
								: ""
					}`}
				></span>
			)}
		</button>
	);
};

export default DynamicAvatar;

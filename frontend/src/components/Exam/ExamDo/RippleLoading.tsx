const RippleLoading = () => (
	<div className="flex flex-col items-center justify-center min-h-screen bg-white">
		<div className="relative flex items-center justify-center">
			{/* Các vòng tròn tỏa ra */}
			<div className="absolute w-24 h-24 bg-pink-100 rounded-full animate-[ping_2s_linear_infinite] opacity-75"></div>
			<div className="absolute w-16 h-16 bg-pink-200 rounded-full animate-[ping_2s_linear_infinite_500ms] opacity-50"></div>

			{/* Tâm vòng tròn */}
			<div className="relative w-8 h-8 bg-pink-400 rounded-full shadow-lg shadow-pink-200 z-10"></div>
		</div>
		<p className="mt-10 text-pink-500 font-medium tracking-wide animate-pulse">
			Đang chuẩn bị đề thi...
		</p>
	</div>
);
export default RippleLoading;
